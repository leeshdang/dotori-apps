import JSZip from 'jszip';
import {
  DanDocument,
  documentToPlainText,
  ImageBlock,
  ParagraphBlock,
  TableBlock,
  TextRun,
} from '../model';
import { extFromMime, mmToHwpUnit, parseDataUrl, pxToHwpUnit } from '../utils';

function escXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

interface CharStyleKey {
  fontSizePt: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  color: string;
  bgColor: string;
  fontFamily: string;
}

interface ParaStyleKey {
  align: 'LEFT' | 'CENTER' | 'RIGHT' | 'JUSTIFY';
}

function headingDefaultPt(level?: 0 | 1 | 2 | 3): number {
  if (level === 1) return 18;
  if (level === 2) return 14;
  if (level === 3) return 12;
  return 10.5;
}

function mapAlign(align?: ParagraphBlock['align']): ParaStyleKey['align'] {
  if (align === 'center') return 'CENTER';
  if (align === 'right') return 'RIGHT';
  if (align === 'justify') return 'JUSTIFY';
  return 'LEFT';
}

export async function writeHwpx(doc: DanDocument): Promise<Uint8Array> {
  const zip = new JSZip();

  // 1. mimetype MUST be first and stored uncompressed
  zip.file('mimetype', 'application/hwp+zip', { compression: 'STORE' });

  // 2. Collect unique fonts, charStyles, paraStyles, borderFills, and images
  const fontList: string[] = ['Pretendard', 'Noto Sans KR', 'Malgun Gothic'];
  const getFontId = (family?: string): number => {
    const clean = (family || '').split(',')[0].trim();
    if (!clean) return 0;
    const idx = fontList.indexOf(clean);
    if (idx >= 0) return idx;
    fontList.push(clean);
    return fontList.length - 1;
  };

  const charStyles: CharStyleKey[] = [];
  const charStyleMap = new Map<string, number>();

  const ensureCharStyle = (run: TextRun, headingLevel?: 0 | 1 | 2 | 3): number => {
    const keyObj: CharStyleKey = {
      fontSizePt: run.fontSizePt ?? headingDefaultPt(headingLevel),
      bold: run.bold ?? (headingLevel ? headingLevel > 0 : false),
      italic: run.italic ?? false,
      underline: run.underline ?? false,
      strike: run.strike ?? false,
      color: run.color ?? '#000000',
      bgColor: run.bgColor ?? 'none',
      fontFamily: run.fontFamily ?? 'Pretendard',
    };
    const sig = JSON.stringify(keyObj);
    const existing = charStyleMap.get(sig);
    if (existing !== undefined) return existing;
    const id = charStyles.length;
    charStyles.push(keyObj);
    charStyleMap.set(sig, id);
    getFontId(keyObj.fontFamily);
    return id;
  };

  // Ensure default char style id=0
  ensureCharStyle({ text: '' });

  const paraStyles: ParaStyleKey[] = [{ align: 'LEFT' }];
  const paraStyleMap = new Map<string, number>([['LEFT', 0]]);

  const ensureParaStyle = (align?: ParagraphBlock['align']): number => {
    const mapped = mapAlign(align);
    const existing = paraStyleMap.get(mapped);
    if (existing !== undefined) return existing;
    const id = paraStyles.length;
    paraStyles.push({ align: mapped });
    paraStyleMap.set(mapped, id);
    return id;
  };

  // BorderFill id 1 = no border, id 2 = default table border, id 3+ = colored table cell
  const cellBgColors: string[] = [];
  const cellBgMap = new Map<string, number>();
  const ensureCellBorderFill = (bgColor?: string): number => {
    if (!bgColor || bgColor === '#FFFFFF') return 2;
    const norm = bgColor.toUpperCase();
    const existing = cellBgMap.get(norm);
    if (existing !== undefined) return existing;
    const id = 3 + cellBgColors.length;
    cellBgColors.push(norm);
    cellBgMap.set(norm, id);
    return id;
  };

  interface PackedImage {
    id: string;
    href: string;
    mediaType: string;
    bytes: Uint8Array;
  }
  const packedImages: PackedImage[] = [];
  const imageIdMap = new Map<string, string>();

  const registerImage = (img: ImageBlock): string | null => {
    const parsed = parseDataUrl(img.dataUrl);
    if (!parsed) return null;
    const id = `image${packedImages.length + 1}`;
    const ext = extFromMime(parsed.mimeType);
    const href = `BinData/${id}.${ext}`;
    packedImages.push({
      id,
      href,
      mediaType: parsed.mimeType,
      bytes: parsed.bytes,
    });
    imageIdMap.set(img.id, id);
    return id;
  };

  // Pre-scan document blocks
  for (const blk of doc.blocks) {
    if (blk.type === 'paragraph') {
      ensureParaStyle(blk.align);
      for (const r of blk.runs) ensureCharStyle(r, blk.headingLevel);
    } else if (blk.type === 'table') {
      for (const row of blk.rows) {
        for (const cell of row.cells) {
          ensureCellBorderFill(cell.bgColor);
          for (const cp of cell.paragraphs) {
            ensureParaStyle(cp.align);
            for (const r of cp.runs) ensureCharStyle(r, cp.headingLevel);
          }
        }
      }
    } else if (blk.type === 'image') {
      registerImage(blk);
    }
  }

  // 3. Static OWPML container files
  zip.file(
    'version.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
      `<hv:HCFVersion xmlns:hv="http://www.hancom.co.kr/hwpml/2011/version" targetApplication="WORDPROCESSOR" major="5" minor="1" micro="0" buildNumber="1" os="1" xmlVersion="1.2" application="Dotori All Note" appVersion="1.0"/>`
  );

  zip.file(
    'META-INF/container.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
      `<ocf:container xmlns:ocf="urn:oasis:names:tc:opendocument:xmlns:container" xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf">\n` +
      `  <ocf:rootfiles>\n` +
      `    <ocf:rootfile full-path="Contents/content.hpf" media-type="application/hwpml-package+xml"/>\n` +
      `  </ocf:rootfiles>\n` +
      `</ocf:container>`
  );

  zip.file(
    'META-INF/manifest.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
      `<odf:manifest xmlns:odf="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"/>`
  );

  // 4. Write BinData images
  for (const img of packedImages) {
    zip.file(img.href, img.bytes);
  }

  // 5. Contents/content.hpf
  const manifestItems = [
    `<opf:item id="header" href="Contents/header.xml" media-type="application/xml"/>`,
    `<opf:item id="section0" href="Contents/section0.xml" media-type="application/xml"/>`,
    ...packedImages.map(
      (img) =>
        `<opf:item id="${escXml(img.id)}" href="${escXml(img.href)}" media-type="${escXml(img.mediaType)}" isEmbeded="1"/>`
    ),
  ].join('\n    ');

  zip.file(
    'Contents/content.hpf',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
      `<opf:package xmlns:opf="http://www.idpf.org/2007/opf" version="" unique-identifier="" id="">\n` +
      `  <opf:metadata>\n` +
      `    <opf:title>${escXml(doc.title || 'Dotori All Note')}</opf:title>\n` +
      `    <opf:language>ko</opf:language>\n` +
      `    <opf:meta name="creator" content="text">Dotori All Note (DAN)</opf:meta>\n` +
      `  </opf:metadata>\n` +
      `  <opf:manifest>\n    ${manifestItems}\n  </opf:manifest>\n` +
      `  <opf:spine>\n    <opf:itemref idref="header" linear="yes"/>\n    <opf:itemref idref="section0" linear="yes"/>\n  </opf:spine>\n` +
      `</opf:package>`
  );

  // 6. Contents/header.xml
  const renderFontfaces = () => {
    const fontItems = fontList
      .map(
        (name, idx) =>
          `<hh:font id="${idx}" face="${escXml(name)}" type="TTF" isEmbedded="0"/>`
      )
      .join('');
    return ['HANGUL', 'LATIN', 'HANJA', 'JAPANESE', 'OTHER', 'SYMBOL', 'USER']
      .map(
        (lang) =>
          `<hh:fontface lang="${lang}" fontCnt="${fontList.length}">${fontItems}</hh:fontface>`
      )
      .join('\n      ');
  };

  const renderBorderFills = () => {
    const base =
      `<hh:borderFill id="1" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0">` +
      `<hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/>` +
      `<hh:leftBorder type="NONE" width="0.1 mm" color="#000000"/><hh:rightBorder type="NONE" width="0.1 mm" color="#000000"/>` +
      `<hh:topBorder type="NONE" width="0.1 mm" color="#000000"/><hh:bottomBorder type="NONE" width="0.1 mm" color="#000000"/>` +
      `<hh:diagonal type="SOLID" width="0.1 mm" color="#000000"/></hh:borderFill>\n` +
      `<hh:borderFill id="2" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0">` +
      `<hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/>` +
      `<hh:leftBorder type="SOLID" width="0.12 mm" color="#CBD5E1"/><hh:rightBorder type="SOLID" width="0.12 mm" color="#CBD5E1"/>` +
      `<hh:topBorder type="SOLID" width="0.12 mm" color="#CBD5E1"/><hh:bottomBorder type="SOLID" width="0.12 mm" color="#CBD5E1"/>` +
      `<hh:diagonal type="SOLID" width="0.1 mm" color="#000000"/></hh:borderFill>`;

    const extra = cellBgColors
      .map((bg, i) => {
        const id = 3 + i;
        return (
          `<hh:borderFill id="${id}" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0">` +
          `<hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/>` +
          `<hh:leftBorder type="SOLID" width="0.12 mm" color="#CBD5E1"/><hh:rightBorder type="SOLID" width="0.12 mm" color="#CBD5E1"/>` +
          `<hh:topBorder type="SOLID" width="0.12 mm" color="#CBD5E1"/><hh:bottomBorder type="SOLID" width="0.12 mm" color="#CBD5E1"/>` +
          `<hh:diagonal type="SOLID" width="0.1 mm" color="#000000"/>` +
          `<hc:fillBrush><hc:winBrush faceColor="${escXml(bg)}" hatchColor="#000000" alpha="0"/></hc:fillBrush>` +
          `</hh:borderFill>`
        );
      })
      .join('\n      ');
    return `${base}${extra ? '\n      ' + extra : ''}`;
  };

  const renderCharProps = () => {
    return charStyles
      .map((cs, id) => {
        const height = Math.round(cs.fontSizePt * 100);
        const fId = getFontId(cs.fontFamily);
        const boldEl = cs.bold ? '<hh:bold/>' : '';
        const italicEl = cs.italic ? '<hh:italic/>' : '';
        const underlineEl = `<hh:underline type="${cs.underline ? 'BOTTOM' : 'NONE'}" shape="SOLID" color="#000000"/>`;
        const strikeEl = `<hh:strikeout shape="${cs.strike ? 'CONTINUOUS' : 'NONE'}" color="#000000"/>`;
        return (
          `<hh:charPr id="${id}" height="${height}" textColor="${escXml(cs.color)}" shadeColor="${escXml(cs.bgColor)}" useFontSpace="0" useKerning="0" symMark="NONE" borderFillIDRef="1">` +
          `<hh:fontRef hangul="${fId}" latin="${fId}" hanja="${fId}" japanese="${fId}" other="${fId}" symbol="${fId}" user="${fId}"/>` +
          `<hh:ratio hangul="100" latin="100" hanja="100" japanese="100" other="100" symbol="100" user="100"/>` +
          `<hh:spacing hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/>` +
          `<hh:relSz hangul="100" latin="100" hanja="100" japanese="100" other="100" symbol="100" user="100"/>` +
          `<hh:offset hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/>` +
          `${boldEl}${italicEl}${underlineEl}${strikeEl}` +
          `<hh:outline type="NONE"/><hh:shadow type="NONE" color="#C0C0C0" offsetX="10" offsetY="10"/>` +
          `</hh:charPr>`
        );
      })
      .join('\n      ');
  };

  const renderParaProps = () => {
    return paraStyles
      .map(
        (ps, id) =>
          `<hh:paraPr id="${id}" tabPrIDRef="0" condense="0" fontLineHeight="0" snapToGrid="1" suppressLineNumbers="0" checked="0">` +
          `<hh:align horizontal="${ps.align}" vertical="BASELINE"/>` +
          `<hh:heading type="NONE" idRef="0" level="0"/>` +
          `<hh:breakSetting breakLatinWord="KEEP_WORD" breakNonLatinWord="KEEP_WORD" widowOrphan="0" keepWithNext="0" keepLines="0" pageBreakBefore="0" lineWrap="BREAK"/>` +
          `<hh:autoSpacing eAsianEng="0" eAsianNum="0"/>` +
          `<hp:switch><hp:case hp:required-namespace="http://www.hancom.co.kr/hwpml/2016/HwpUnitChar">` +
          `<hh:margin><hc:intent value="0" unit="HWPUNIT"/><hc:left value="0" unit="HWPUNIT"/><hc:right value="0" unit="HWPUNIT"/><hc:prev value="0" unit="HWPUNIT"/><hc:next value="0" unit="HWPUNIT"/></hh:margin>` +
          `<hh:lineSpacing type="PERCENT" value="160" unit="HWPUNIT"/></hp:case><hp:default>` +
          `<hh:margin><hc:intent value="0" unit="HWPUNIT"/><hc:left value="0" unit="HWPUNIT"/><hc:right value="0" unit="HWPUNIT"/><hc:prev value="0" unit="HWPUNIT"/><hc:next value="0" unit="HWPUNIT"/></hh:margin>` +
          `<hh:lineSpacing type="PERCENT" value="160" unit="HWPUNIT"/></hp:default></hp:switch>` +
          `<hh:border borderFillIDRef="1" offsetLeft="0" offsetRight="0" offsetTop="0" offsetBottom="0" connect="0" ignoreMargin="0"/>` +
          `</hh:paraPr>`
      )
      .join('\n      ');
  };

  zip.file(
    'Contents/header.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
      `<hh:head xmlns:hh="http://www.hancom.co.kr/hwpml/2011/head" xmlns:hc="http://www.hancom.co.kr/hwpml/2011/core" xmlns:hp="http://www.hancom.co.kr/hwpml/2011/paragraph" version="1.2" secCnt="1">\n` +
      `  <hh:beginNum page="1" footnote="1" endnote="1" pic="1" tbl="1" equation="1"/>\n` +
      `  <hh:refList>\n` +
      `    <hh:fontfaces itemCnt="7">\n      ${renderFontfaces()}\n    </hh:fontfaces>\n` +
      `    <hh:borderFills itemCnt="${2 + cellBgColors.length}">\n      ${renderBorderFills()}\n    </hh:borderFills>\n` +
      `    <hh:charProperties itemCnt="${charStyles.length}">\n      ${renderCharProps()}\n    </hh:charProperties>\n` +
      `    <hh:tabProperties itemCnt="1"><hh:tabPr id="0" autoTabLeft="0" autoTabRight="0"/></hh:tabProperties>\n` +
      `    <hh:numberings itemCnt="1"><hh:numbering id="1" start="0"><hh:paraHead start="1" level="1" align="LEFT" useInstWidth="1" autoIndent="1" widthAdjust="0" textOffsetType="PERCENT" textOffset="50" numFormat="DIGIT" charPrIDRef="4294967295" checkable="0">^1.</hh:paraHead></hh:numbering></hh:numberings>\n` +
      `    <hh:paraProperties itemCnt="${paraStyles.length}">\n      ${renderParaProps()}\n    </hh:paraProperties>\n` +
      `    <hh:styles itemCnt="1"><hh:style id="0" type="PARA" name="바탕글" engName="Normal" paraPrIDRef="0" charPrIDRef="0" nextStyleIDRef="0" langID="1042" lockForm="0"/></hh:styles>\n` +
      `  </hh:refList>\n` +
      `</hh:head>`
  );

  // 7. Contents/section0.xml
  const pageW = mmToHwpUnit(doc.pageSetup.widthMm);
  const pageH = mmToHwpUnit(doc.pageSetup.heightMm);
  const mTop = mmToHwpUnit(doc.pageSetup.marginTopMm);
  const mBottom = mmToHwpUnit(doc.pageSetup.marginBottomMm);
  const mLeft = mmToHwpUnit(doc.pageSetup.marginLeftMm);
  const mRight = mmToHwpUnit(doc.pageSetup.marginRightMm);
  const contentWidth = Math.max(10000, pageW - mLeft - mRight);

  const secPrXml =
    `<hp:secPr id="" textDirection="HORIZONTAL" spaceColumns="1134" tabStop="8000" tabStopVal="4000" tabStopUnit="HWPUNIT" outlineShapeIDRef="1" memoShapeIDRef="0" textVerticalWidthHead="0" masterPageCnt="0">` +
    `<hp:grid lineGrid="0" charGrid="0" wonggojiFormat="0"/>` +
    `<hp:startNum pageStartsOn="BOTH" page="0" pic="0" tbl="0" equation="0"/>` +
    `<hp:visibility hideFirstHeader="0" hideFirstFooter="0" hideFirstMasterPage="0" border="SHOW_ALL" fill="SHOW_ALL" hideFirstPageNum="0" hideFirstEmptyLine="0" showLineNumber="0"/>` +
    `<hp:lineNumberShape restartType="0" countBy="0" distance="0" startNumber="0"/>` +
    `<hp:pagePr landscape="${doc.pageSetup.orientation === 'landscape' ? 'WIDELY' : 'NARROWLY'}" width="${pageW}" height="${pageH}" gutterType="LEFT_ONLY">` +
    `<hp:margin header="4252" footer="4252" gutter="0" left="${mLeft}" right="${mRight}" top="${mTop}" bottom="${mBottom}"/>` +
    `</hp:pagePr>` +
    `</hp:secPr>`;

  const renderTContent = (txt: string): string => {
    const escaped = escXml(txt)
      .replace(/\t/g, '<hp:tab width="4000" leader="NONE" type="LEFT"/>')
      .replace(/\n/g, '<hp:lineBreak/>');
    return `<hp:t>${escaped}</hp:t>`;
  };

  let pSeq = 1;
  let objIdSeq = 1000;

  const renderParagraphXml = (p: ParagraphBlock, includeSecPr: boolean): string => {
    const pId = pSeq++;
    const pPrId = ensureParaStyle(p.align);
    const prefix =
      p.listType === 'bullet' ? '• ' : p.listType === 'ordered' ? '1. ' : '';
    const runs = p.runs.length > 0 ? p.runs : [{ text: '' }];

    const runsXml = runs
      .map((r, idx) => {
        const cPrId = ensureCharStyle(r, p.headingLevel);
        const textVal = (idx === 0 ? prefix : '') + r.text;
        const tNode = textVal ? renderTContent(textVal) : '';
        if (includeSecPr && idx === 0) {
          return `<hp:run charPrIDRef="${cPrId}">${secPrXml}${tNode}</hp:run>`;
        }
        return `<hp:run charPrIDRef="${cPrId}">${tNode}</hp:run>`;
      })
      .join('');

    return `<hp:p id="${pId}" paraPrIDRef="${pPrId}" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0">${runsXml}</hp:p>`;
  };

  const renderTableXml = (tbl: TableBlock, includeSecPr: boolean): string => {
    const rowCnt = tbl.rows.length;
    const colCnt = Math.max(
      1,
      ...tbl.rows.map((r) => r.cells.reduce((acc, c) => acc + Math.max(1, c.colSpan), 0))
    );
    const defaultColW = Math.floor(contentWidth / colCnt);
    const tblId = objIdSeq++;

    const occupied = new Set<string>();
    const trsXml = tbl.rows
      .map((row, rIdx) => {
        let cCursor = 0;
        const tcsXml = row.cells
          .map((cell) => {
            while (occupied.has(`${rIdx}:${cCursor}`)) cCursor += 1;
            const colAddr = cCursor;
            const colSpan = Math.max(1, cell.colSpan);
            const rowSpan = Math.max(1, cell.rowSpan);
            for (let dr = 0; dr < rowSpan; dr += 1) {
              for (let dc = 0; dc < colSpan; dc += 1) {
                occupied.add(`${rIdx + dr}:${colAddr + dc}`);
              }
            }
            cCursor += colSpan;

            const bfId = ensureCellBorderFill(cell.bgColor);
            const cellW = defaultColW * colSpan;
            const cellParas = cell.paragraphs.length > 0 ? cell.paragraphs : [{ type: 'paragraph' as const, id: 'cp', runs: [{ text: '' }] }];
            const innerPs = cellParas.map((cp) => renderParagraphXml(cp, false)).join('');

            return (
              `<hp:tc name="" header="0" hasMargin="0" protect="0" editable="0" dirty="0" borderFillIDRef="${bfId}">` +
              `<hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="CENTER" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">` +
              innerPs +
              `</hp:subList>` +
              `<hp:cellAddr colAddr="${colAddr}" rowAddr="${rIdx}"/>` +
              `<hp:cellSpan colSpan="${colSpan}" rowSpan="${rowSpan}"/>` +
              `<hp:cellSz width="${cellW}" height="2400"/>` +
              `<hp:cellMargin left="510" right="510" top="141" bottom="141"/>` +
              `</hp:tc>`
            );
          })
          .join('');
        return `<hp:tr>${tcsXml}</hp:tr>`;
      })
      .join('');

    const tblXml =
      `<hp:tbl id="${tblId}" zOrder="0" numberingType="TABLE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" pageBreak="CELL" repeatHeader="1" rowCnt="${rowCnt}" colCnt="${colCnt}" cellSpacing="0" borderFillIDRef="2" noAdjust="0">` +
      `<hp:sz width="${contentWidth}" widthRelTo="ABSOLUTE" height="${rowCnt * 2400}" heightRelTo="ABSOLUTE" protect="0"/>` +
      `<hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="PARA" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/>` +
      `<hp:outMargin left="283" right="283" top="283" bottom="283"/>` +
      `<hp:inMargin left="510" right="510" top="141" bottom="141"/>` +
      trsXml +
      `</hp:tbl>`;

    const pId = pSeq++;
    const secPart = includeSecPr ? secPrXml : '';
    return `<hp:p id="${pId}" paraPrIDRef="0" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="0">${secPart}${tblXml}</hp:run></hp:p>`;
  };

  const renderImageXml = (img: ImageBlock, includeSecPr: boolean): string => {
    const binId = imageIdMap.get(img.id);
    if (!binId) {
      return renderParagraphXml(
        { type: 'paragraph', id: 'fallback', runs: [{ text: img.alt ? `[이미지: ${img.alt}]` : '' }] },
        includeSecPr
      );
    }
    const w = pxToHwpUnit(img.widthPx ?? 360);
    const h = pxToHwpUnit(img.heightPx ?? 240);
    const picId = objIdSeq++;
    const pId = pSeq++;
    const secPart = includeSecPr ? secPrXml : '';

    const picXml =
      `<hp:pic id="${picId}" zOrder="0" numberingType="PICTURE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" href="" groupLevel="0" instid="${picId}" reverse="0">` +
      `<hp:offset x="0" y="0"/>` +
      `<hp:orgSz width="${w}" height="${h}"/>` +
      `<hp:curSz width="${w}" height="${h}"/>` +
      `<hp:flip horizontal="0" vertical="0"/>` +
      `<hp:rotationInfo angle="0" centerX="${Math.floor(w / 2)}" centerY="${Math.floor(h / 2)}" rotateimage="1"/>` +
      `<hp:renderingInfo><hc:transMatrix e1="1" e2="0" e3="0" e4="0" e5="1" e6="0"/><hc:scaMatrix e1="1" e2="0" e3="0" e4="0" e5="1" e6="0"/><hc:rotMatrix e1="1" e2="0" e3="0" e4="0" e5="1" e6="0"/></hp:renderingInfo>` +
      `<hc:img binaryItemIDRef="${escXml(binId)}" bright="0" contrast="0" effect="REAL_PIC" alpha="0"/>` +
      `<hp:imgRect><hc:pt0 x="0" y="0"/><hc:pt1 x="${w}" y="0"/><hc:pt2 x="${w}" y="${h}"/><hc:pt3 x="0" y="${h}"/></hp:imgRect>` +
      `<hp:imgClip left="0" right="${w}" top="0" bottom="${h}"/>` +
      `<hp:inMargin left="0" right="0" top="0" bottom="0"/>` +
      `<hp:imgDim dimwidth="${w}" dimheight="${h}"/>` +
      `<hp:sz width="${w}" widthRelTo="ABSOLUTE" height="${h}" heightRelTo="ABSOLUTE" protect="0"/>` +
      `<hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="PARA" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/>` +
      `<hp:outMargin left="0" right="0" top="0" bottom="0"/>` +
      `</hp:pic>`;

    return `<hp:p id="${pId}" paraPrIDRef="0" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="0">${secPart}${picXml}</hp:run></hp:p>`;
  };

  const blocksToRender = doc.blocks.length > 0 ? doc.blocks : [{ type: 'paragraph' as const, id: 'empty', runs: [{ text: '' }] }];
  const bodyXml = blocksToRender
    .map((blk, idx) => {
      const includeSecPr = idx === 0;
      if (blk.type === 'paragraph') return renderParagraphXml(blk, includeSecPr);
      if (blk.type === 'table') return renderTableXml(blk, includeSecPr);
      return renderImageXml(blk, includeSecPr);
    })
    .join('\n  ');

  zip.file(
    'Contents/section0.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
      `<hs:sec xmlns:ha="http://www.hancom.co.kr/hwpml/2011/app" xmlns:hp="http://www.hancom.co.kr/hwpml/2011/paragraph" xmlns:hp10="http://www.hancom.co.kr/hwpml/2016/paragraph" xmlns:hs="http://www.hancom.co.kr/hwpml/2011/section" xmlns:hc="http://www.hancom.co.kr/hwpml/2011/core" xmlns:hh="http://www.hancom.co.kr/hwpml/2011/head" xmlns:hhs="http://www.hancom.co.kr/hwpml/2011/history" xmlns:hm="http://www.hancom.co.kr/hwpml/2011/master-page" xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="http://www.idpf.org/2007/opf/">\n` +
      `  ${bodyXml}\n` +
      `</hs:sec>`
  );

  // 8. Preview text
  zip.file('Preview/PrvText.txt', documentToPlainText(doc));

  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}

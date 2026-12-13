import { XMLParser } from 'fast-xml-parser';
import JSZip from 'jszip';
import {
  createParagraph,
  DanDocument,
  DEFAULT_PAGE_SETUP,
  DocBlock,
  ImageBlock,
  nextBlockId,
  PageSetup,
  ParagraphBlock,
  TableBlock,
  TableCell,
  TableRow,
  TextRun,
} from '../model';
import { guessImageMimeFromExt, hwpUnitToMm, hwpUnitToPx, uint8ToBase64 } from '../utils';

type XmlNode = Record<string, unknown>;

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  preserveOrder: true,
  trimValues: false,
  parseTagValue: false,
  processEntities: true,
});

function localName(key: string): string {
  const idx = key.indexOf(':');
  return idx >= 0 ? key.slice(idx + 1) : key;
}

function getTagName(node: XmlNode): string | null {
  for (const k of Object.keys(node)) {
    if (k !== ':@' && k !== '#text') return k;
  }
  return null;
}

function getAttrs(node: XmlNode): Record<string, string> {
  return (node[':@'] as Record<string, string> | undefined) ?? {};
}

function getChildren(node: XmlNode, tagKey: string): XmlNode[] {
  const val = node[tagKey];
  return Array.isArray(val) ? (val as XmlNode[]) : [];
}

function findChildrenByLocalName(nodes: XmlNode[], targetLocal: string): XmlNode[] {
  const found: XmlNode[] = [];
  for (const node of nodes) {
    const tag = getTagName(node);
    if (!tag) continue;
    if (localName(tag) === targetLocal) {
      found.push(node);
    }
  }
  return found;
}

function findFirstDeep(nodes: XmlNode[], targetLocal: string): XmlNode | null {
  for (const node of nodes) {
    const tag = getTagName(node);
    if (!tag) continue;
    if (localName(tag) === targetLocal) return node;
    const children = getChildren(node, tag);
    const hit = findFirstDeep(children, targetLocal);
    if (hit) return hit;
  }
  return null;
}

function findAllDeep(nodes: XmlNode[], targetLocal: string): XmlNode[] {
  const result: XmlNode[] = [];
  for (const node of nodes) {
    const tag = getTagName(node);
    if (!tag) continue;
    if (localName(tag) === targetLocal) {
      result.push(node);
    }
    const children = getChildren(node, tag);
    if (children.length > 0) {
      result.push(...findAllDeep(children, targetLocal));
    }
  }
  return result;
}

function attrVal(node: XmlNode, name: string): string | undefined {
  const attrs = getAttrs(node);
  return attrs[`@_${name}`];
}

function normalizeColor(c?: string): string | undefined {
  if (!c) return undefined;
  const trimmed = c.trim();
  if (!trimmed || trimmed.toLowerCase() === 'none') return undefined;
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) return trimmed.toUpperCase();
  return undefined;
}

interface HwpxCharStyle {
  fontSizePt?: number;
  color?: string;
  bgColor?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  fontFamily?: string;
}

interface HwpxParaStyle {
  align?: ParagraphBlock['align'];
}

export async function parseHwpx(
  buffer: Uint8Array,
  fileName = 'document.hwpx'
): Promise<DanDocument> {
  const zip = await JSZip.loadAsync(buffer);
  const title = fileName.replace(/\.hwpx$/i, '') || 'HWPX 문서';
  const warnings: string[] = [];

  // 1. Load BinData assets as Data URLs
  const binDataByPath = new Map<string, string>();
  const binDataById = new Map<string, string>();

  const zipPaths = Object.keys(zip.files);
  for (const zp of zipPaths) {
    const fileObj = zip.files[zp];
    if (fileObj.dir) continue;
    if (/^BinData\//i.test(zp)) {
      const bytes = await fileObj.async('uint8array');
      const mime = guessImageMimeFromExt(zp);
      const dataUrl = `data:${mime};base64,${uint8ToBase64(bytes)}`;
      binDataByPath.set(zp.toLowerCase(), dataUrl);
      const stem = zp.replace(/^BinData\//i, '').replace(/\.[^.]+$/, '');
      binDataById.set(stem.toLowerCase(), dataUrl);
    }
  }

  // 2. Parse Contents/content.hpf to map manifest IDs & spine order
  const sectionPaths: string[] = [];
  const hpfFile = zip.file(/^Contents\/content\.hpf$/i)[0];
  if (hpfFile) {
    const hpfXml = await hpfFile.async('string');
    const hpfNodes = xmlParser.parse(hpfXml) as XmlNode[];
    const items = findAllDeep(hpfNodes, 'item');
    const idToHref = new Map<string, string>();

    for (const item of items) {
      const id = attrVal(item, 'id');
      const href = attrVal(item, 'href');
      if (id && href) {
        idToHref.set(id, href);
        const normHref = href.replace(/^\.?\//, '').toLowerCase();
        const binUrl = binDataByPath.get(normHref);
        if (binUrl) {
          binDataById.set(id.toLowerCase(), binUrl);
        }
      }
    }

    const itemRefs = findAllDeep(hpfNodes, 'itemref');
    for (const ref of itemRefs) {
      const idref = attrVal(ref, 'idref');
      if (!idref) continue;
      const href = idToHref.get(idref);
      if (href && /section\d+\.xml$/i.test(href)) {
        const full = href.startsWith('Contents/') ? href : `Contents/${href.replace(/^\.?\//, '')}`;
        sectionPaths.push(full);
      }
    }
  }

  // Fallback section discovery
  if (sectionPaths.length === 0) {
    const discovered = zipPaths
      .filter((p) => /^Contents\/section\d+\.xml$/i.test(p))
      .sort((a, b) => {
        const na = parseInt(a.replace(/\D+/g, ''), 10) || 0;
        const nb = parseInt(b.replace(/\D+/g, ''), 10) || 0;
        return na - nb;
      });
    sectionPaths.push(...discovered);
  }

  // 3. Parse Contents/header.xml for fonts, charPr, paraPr, borderFill
  const fontsById = new Map<string, string>();
  const charStyles = new Map<string, HwpxCharStyle>();
  const paraStyles = new Map<string, HwpxParaStyle>();
  const borderFillBg = new Map<string, string>();

  const headerFile = zip.file(/^Contents\/header\.xml$/i)[0];
  if (headerFile) {
    const headerXml = await headerFile.async('string');
    const headerNodes = xmlParser.parse(headerXml) as XmlNode[];

    // Fontfaces (HANGUL preferred, fallback ANY)
    for (const ff of findAllDeep(headerNodes, 'fontface')) {
      const lang = (attrVal(ff, 'lang') || '').toUpperCase();
      if (lang !== 'HANGUL' && fontsById.size > 0) continue;
      const ffTag = getTagName(ff)!;
      for (const fontNode of findChildrenByLocalName(getChildren(ff, ffTag), 'font')) {
        const fid = attrVal(fontNode, 'id');
        const face = attrVal(fontNode, 'face');
        if (fid !== undefined && face) {
          fontsById.set(fid, face);
        }
      }
    }

    // BorderFills (for table cell background colors)
    for (const bf of findAllDeep(headerNodes, 'borderFill')) {
      const id = attrVal(bf, 'id');
      if (!id) continue;
      const bfTag = getTagName(bf)!;
      const winBrush = findFirstDeep(getChildren(bf, bfTag), 'winBrush');
      if (winBrush) {
        const faceColor = normalizeColor(attrVal(winBrush, 'faceColor'));
        if (faceColor && faceColor !== '#FFFFFF') {
          borderFillBg.set(id, faceColor);
        }
      }
    }

    // CharProperties
    for (const cp of findAllDeep(headerNodes, 'charPr')) {
      const id = attrVal(cp, 'id');
      if (id === undefined) continue;
      const cpTag = getTagName(cp)!;
      const children = getChildren(cp, cpTag);

      const heightNum = parseInt(attrVal(cp, 'height') || '1000', 10);
      const fontSizePt = heightNum > 0 ? Math.round((heightNum / 100) * 10) / 10 : undefined;
      const textColor = normalizeColor(attrVal(cp, 'textColor'));
      const shadeColor = normalizeColor(attrVal(cp, 'shadeColor'));

      const boldNode = findChildrenByLocalName(children, 'bold')[0];
      const italicNode = findChildrenByLocalName(children, 'italic')[0];
      const underlineNode = findChildrenByLocalName(children, 'underline')[0];
      const strikeNode = findChildrenByLocalName(children, 'strikeout')[0];
      const fontRefNode = findChildrenByLocalName(children, 'fontRef')[0];

      const underlineType = underlineNode ? (attrVal(underlineNode, 'type') || 'NONE').toUpperCase() : 'NONE';
      const strikeShape = strikeNode ? (attrVal(strikeNode, 'shape') || 'NONE').toUpperCase() : 'NONE';
      const hangulFontId = fontRefNode ? attrVal(fontRefNode, 'hangul') : undefined;

      charStyles.set(id, {
        fontSizePt,
        color: textColor && textColor !== '#000000' ? textColor : undefined,
        bgColor: shadeColor,
        bold: Boolean(boldNode),
        italic: Boolean(italicNode),
        underline: underlineType !== 'NONE',
        strike: strikeShape !== 'NONE',
        fontFamily: hangulFontId !== undefined ? fontsById.get(hangulFontId) : undefined,
      });
    }

    // ParaProperties
    for (const pp of findAllDeep(headerNodes, 'paraPr')) {
      const id = attrVal(pp, 'id');
      if (id === undefined) continue;
      const ppTag = getTagName(pp)!;
      const alignNode = findFirstDeep(getChildren(pp, ppTag), 'align');
      const horiz = (alignNode ? attrVal(alignNode, 'horizontal') : '')?.toLowerCase();
      const alignMap: Record<string, ParagraphBlock['align']> = {
        left: 'left',
        center: 'center',
        right: 'right',
        justify: 'justify',
        distribute: 'justify',
      };
      paraStyles.set(id, {
        align: horiz && alignMap[horiz] ? alignMap[horiz] : 'left',
      });
    }
  }

  // 4. Parse Sections
  const pageSetup: PageSetup = { ...DEFAULT_PAGE_SETUP };
  const blocks: DocBlock[] = [];

  const extractTextFromTNode = (tNode: XmlNode): string => {
    const tTag = getTagName(tNode);
    if (!tTag) return '';
    const children = getChildren(tNode, tTag);
    let out = '';
    for (const child of children) {
      if (typeof child['#text'] === 'string') {
        out += child['#text'];
        continue;
      }
      const cTag = getTagName(child);
      if (!cTag) continue;
      const ln = localName(cTag);
      if (ln === 'tab') out += '\t';
      else if (ln === 'lineBreak') out += '\n';
      else if (ln === 'fwSpace' || ln === 'nbSpace') out += ' ';
      else if (ln === 'hyphen') out += '-';
    }
    return out;
  };

  const parsePictureNode = (picNode: XmlNode): ImageBlock | null => {
    const picTag = getTagName(picNode)!;
    const children = getChildren(picNode, picTag);
    const imgNode = findFirstDeep(children, 'img');
    if (!imgNode) return null;

    const binIdRef = attrVal(imgNode, 'binaryItemIDRef');
    if (!binIdRef) return null;
    const dataUrl = binDataById.get(binIdRef.toLowerCase());
    if (!dataUrl) return null;

    const curSz = findFirstDeep(children, 'curSz') ?? findFirstDeep(children, 'orgSz');
    const w = curSz ? parseInt(attrVal(curSz, 'width') || '0', 10) : 0;
    const h = curSz ? parseInt(attrVal(curSz, 'height') || '0', 10) : 0;

    const mimeMatch = dataUrl.match(/^data:([^;]+);base64,/);
    return {
      type: 'image',
      id: nextBlockId('img'),
      dataUrl,
      mimeType: mimeMatch ? mimeMatch[1] : 'image/png',
      widthPx: w > 0 ? hwpUnitToPx(w) : undefined,
      heightPx: h > 0 ? hwpUnitToPx(h) : undefined,
      alt: binIdRef,
    };
  };

  const parseTableNode = (tblNode: XmlNode): TableBlock | null => {
    const tblTag = getTagName(tblNode)!;
    const trNodes = findChildrenByLocalName(getChildren(tblNode, tblTag), 'tr');
    const rows: TableRow[] = [];

    for (const tr of trNodes) {
      const trTag = getTagName(tr)!;
      const tcNodes = findChildrenByLocalName(getChildren(tr, trTag), 'tc');
      const cells: TableCell[] = [];

      for (const tc of tcNodes) {
        const tcTag = getTagName(tc)!;
        const tcChildren = getChildren(tc, tcTag);
        const spanNode = findChildrenByLocalName(tcChildren, 'cellSpan')[0];
        const colSpan = spanNode ? Math.max(1, parseInt(attrVal(spanNode, 'colSpan') || '1', 10) || 1) : 1;
        const rowSpan = spanNode ? Math.max(1, parseInt(attrVal(spanNode, 'rowSpan') || '1', 10) || 1) : 1;

        const bfId = attrVal(tc, 'borderFillIDRef');
        const bgColor = bfId ? borderFillBg.get(bfId) : undefined;

        const subListNode = findChildrenByLocalName(tcChildren, 'subList')[0];
        const cellParagraphs: ParagraphBlock[] = [];
        if (subListNode) {
          const slTag = getTagName(subListNode)!;
          for (const pNode of findChildrenByLocalName(getChildren(subListNode, slTag), 'p')) {
            const parsedP = parseParagraphNode(pNode);
            cellParagraphs.push(parsedP.paragraph);
          }
        }

        cells.push({
          colSpan,
          rowSpan,
          bgColor,
          paragraphs: cellParagraphs.length > 0 ? cellParagraphs : [createParagraph('')],
        });
      }

      if (cells.length > 0) rows.push({ cells });
    }

    if (rows.length === 0) return null;
    return {
      type: 'table',
      id: nextBlockId('tbl'),
      rows,
    };
  };

  const parseParagraphNode = (
    pNode: XmlNode
  ): { paragraph: ParagraphBlock; extraBlocks: DocBlock[] } => {
    const pTag = getTagName(pNode)!;
    const paraPrId = attrVal(pNode, 'paraPrIDRef');
    const pStyle = paraPrId ? paraStyles.get(paraPrId) : undefined;
    const children = getChildren(pNode, pTag);

    const runs: TextRun[] = [];
    const extraBlocks: DocBlock[] = [];

    for (const runNode of findChildrenByLocalName(children, 'run')) {
      const runTag = getTagName(runNode)!;
      const charPrId = attrVal(runNode, 'charPrIDRef');
      const cStyle = charPrId ? charStyles.get(charPrId) : undefined;

      for (const rChild of getChildren(runNode, runTag)) {
        const rcTag = getTagName(rChild);
        if (!rcTag) continue;
        const ln = localName(rcTag);

        if (ln === 't') {
          const text = extractTextFromTNode(rChild);
          if (text) {
            runs.push({
              text,
              bold: cStyle?.bold,
              italic: cStyle?.italic,
              underline: cStyle?.underline,
              strike: cStyle?.strike,
              fontSizePt: cStyle?.fontSizePt,
              fontFamily: cStyle?.fontFamily,
              color: cStyle?.color,
              bgColor: cStyle?.bgColor,
            });
          }
        } else if (ln === 'secPr') {
          const secChildren = getChildren(rChild, rcTag);
          const pagePr = findChildrenByLocalName(secChildren, 'pagePr')[0];
          if (pagePr) {
            const w = parseInt(attrVal(pagePr, 'width') || '0', 10);
            const h = parseInt(attrVal(pagePr, 'height') || '0', 10);
            const landscape = (attrVal(pagePr, 'landscape') || '').toUpperCase();
            if (w > 1000 && h > 1000) {
              pageSetup.widthMm = hwpUnitToMm(w);
              pageSetup.heightMm = hwpUnitToMm(h);
              pageSetup.orientation = landscape === 'WIDELY' ? 'landscape' : 'portrait';
            }
            const pagePrTag = getTagName(pagePr)!;
            const margin = findChildrenByLocalName(getChildren(pagePr, pagePrTag), 'margin')[0];
            if (margin) {
              const top = parseInt(attrVal(margin, 'top') || '0', 10);
              const bottom = parseInt(attrVal(margin, 'bottom') || '0', 10);
              const left = parseInt(attrVal(margin, 'left') || '0', 10);
              const right = parseInt(attrVal(margin, 'right') || '0', 10);
              if (top > 0) pageSetup.marginTopMm = hwpUnitToMm(top);
              if (bottom > 0) pageSetup.marginBottomMm = hwpUnitToMm(bottom);
              if (left > 0) pageSetup.marginLeftMm = hwpUnitToMm(left);
              if (right > 0) pageSetup.marginRightMm = hwpUnitToMm(right);
            }
          }
        } else if (ln === 'tbl') {
          const tbl = parseTableNode(rChild);
          if (tbl) extraBlocks.push(tbl);
        } else if (ln === 'pic') {
          const pic = parsePictureNode(rChild);
          if (pic) extraBlocks.push(pic);
        } else if (ln === 'ctrl') {
          // Ignore header/footer sub-trees, or handle footnotes gracefully if needed
        }
      }
    }

    const paragraph = createParagraph('', {
      align: pStyle?.align ?? 'left',
      runs: runs.length > 0 ? runs : [{ text: '' }],
    });
    return { paragraph, extraBlocks };
  };

  for (const secPath of sectionPaths) {
    const secFile = zip.file(secPath) ?? zip.file(new RegExp(`^${secPath.replace('/', '\\/')}$`, 'i'))[0];
    if (!secFile) continue;

    const secXml = await secFile.async('string');
    const secNodes = xmlParser.parse(secXml) as XmlNode[];
    const secRoot = findFirstDeep(secNodes, 'sec');
    if (!secRoot) continue;
    const secTag = getTagName(secRoot)!;

    for (const pNode of findChildrenByLocalName(getChildren(secRoot, secTag), 'p')) {
      const res = parseParagraphNode(pNode);
      const hasText = res.paragraph.runs.some((r) => r.text.length > 0);
      if (hasText || res.extraBlocks.length === 0) {
        blocks.push(res.paragraph);
      }
      blocks.push(...res.extraBlocks);
    }
  }

  if (sectionPaths.length === 0) {
    warnings.push('HWPX 섹션 파일(Contents/section*.xml)을 찾을 수 없습니다.');
  }
  if (blocks.length === 0) {
    blocks.push(createParagraph(''));
  }

  return {
    title,
    sourceFormat: 'hwpx',
    sourceFileName: fileName,
    pageSetup,
    blocks,
    warnings,
    metadata: {
      sectionCount: sectionPaths.length,
    },
  };
}

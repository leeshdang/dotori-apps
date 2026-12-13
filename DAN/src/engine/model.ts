export interface TextRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  fontSizePt?: number;
  fontFamily?: string;
  color?: string;
  bgColor?: string;
}

export interface ParagraphBlock {
  type: 'paragraph';
  id: string;
  align?: 'left' | 'center' | 'right' | 'justify';
  headingLevel?: 0 | 1 | 2 | 3;
  lineHeight?: number;
  spaceBeforePt?: number;
  spaceAfterPt?: number;
  listType?: 'none' | 'bullet' | 'ordered';
  runs: TextRun[];
}

export interface TableCell {
  colSpan: number;
  rowSpan: number;
  bgColor?: string;
  paragraphs: ParagraphBlock[];
}

export interface TableRow {
  cells: TableCell[];
}

export interface TableBlock {
  type: 'table';
  id: string;
  rows: TableRow[];
  colWidthsPct?: number[];
}

export interface ImageBlock {
  type: 'image';
  id: string;
  dataUrl: string;
  mimeType: string;
  widthPx?: number;
  heightPx?: number;
  alt?: string;
}

export type DocBlock = ParagraphBlock | TableBlock | ImageBlock;

export interface PageSetup {
  widthMm: number;
  heightMm: number;
  marginTopMm: number;
  marginBottomMm: number;
  marginLeftMm: number;
  marginRightMm: number;
  orientation: 'portrait' | 'landscape';
}

export interface DanDocument {
  title: string;
  sourceFormat: 'hwpx' | 'hwp' | 'md' | 'txt' | 'html' | 'new';
  sourceFileName: string;
  pageSetup: PageSetup;
  blocks: DocBlock[];
  warnings: string[];
  metadata: {
    author?: string;
    originalHwpVersion?: string;
    sectionCount?: number;
  };
}

export interface DocumentStats {
  chars: number;
  charsNoSpace: number;
  words: number;
  paragraphs: number;
  tables: number;
  images: number;
}

let idCounter = 0;
export function nextBlockId(prefix = 'blk'): string {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${idCounter}`;
}

export const DEFAULT_PAGE_SETUP: PageSetup = {
  widthMm: 210,
  heightMm: 297,
  marginTopMm: 20,
  marginBottomMm: 20,
  marginLeftMm: 20,
  marginRightMm: 20,
  orientation: 'portrait',
};

export function createParagraph(
  text = '',
  opts: Partial<Omit<ParagraphBlock, 'type' | 'id' | 'runs'>> & { runs?: TextRun[] } = {}
): ParagraphBlock {
  return {
    type: 'paragraph',
    id: nextBlockId('p'),
    align: opts.align ?? 'left',
    headingLevel: opts.headingLevel ?? 0,
    lineHeight: opts.lineHeight,
    spaceBeforePt: opts.spaceBeforePt,
    spaceAfterPt: opts.spaceAfterPt,
    listType: opts.listType ?? 'none',
    runs: opts.runs ?? (text ? [{ text }] : [{ text: '' }]),
  };
}

export function createEmptyDocument(title = '제목 없는 문서'): DanDocument {
  return {
    title,
    sourceFormat: 'new',
    sourceFileName: 'Untitled.hwpx',
    pageSetup: { ...DEFAULT_PAGE_SETUP },
    blocks: [createParagraph('')],
    warnings: [],
    metadata: {},
  };
}

export function createSampleDocument(): DanDocument {
  return {
    title: '도토리 올노트 샘플 공문서',
    sourceFormat: 'new',
    sourceFileName: 'Sample_Document.hwpx',
    pageSetup: { ...DEFAULT_PAGE_SETUP },
    warnings: [],
    metadata: { author: 'Dotori All Note', sectionCount: 1 },
    blocks: [
      createParagraph('', {
        align: 'center',
        headingLevel: 1,
        runs: [{ text: '2026년도 도토리 툴즈 업무 협조 안내문', bold: true, fontSizePt: 18, color: '#1E293B' }],
      }),
      createParagraph('', {
        align: 'left',
        runs: [
          { text: '안녕하세요. ', fontSizePt: 11 },
          { text: 'Dotori All Note (DAN)', bold: true, color: '#4F46E5', fontSizePt: 11 },
          { text: '은 외부 HWP 전용 오픈소스 의존성 없이 순수 자체 엔진으로 ', fontSizePt: 11 },
          { text: '.hwpx / .hwp / .md / .txt', bold: true, underline: true, fontSizePt: 11 },
          { text: ' 문서를 열고 편집할 수 있는 클린룸 문서 편집기입니다.', fontSizePt: 11 },
        ],
      }),
      createParagraph('', {
        headingLevel: 2,
        runs: [{ text: '1. 주요 기능 및 지원 포맷', bold: true, fontSizePt: 13, color: '#0F172A' }],
      }),
      createParagraph('', {
        listType: 'bullet',
        runs: [{ text: 'HWPX (KS X 6101 / OWPML) 문서 열기, 편집 및 표준 규격 저장', fontSizePt: 10.5 }],
      }),
      createParagraph('', {
        listType: 'bullet',
        runs: [{ text: 'HWP 5.0 (.hwp) 바이너리 문서 열기 후 표준 HWPX / HTML / MD / PDF 변환 저장', fontSizePt: 10.5 }],
      }),
      createParagraph('', {
        headingLevel: 2,
        runs: [{ text: '2. 문서 요약표', bold: true, fontSizePt: 13, color: '#0F172A' }],
      }),
      {
        type: 'table',
        id: nextBlockId('tbl'),
        colWidthsPct: [28, 36, 36],
        rows: [
          {
            cells: [
              { colSpan: 1, rowSpan: 1, bgColor: '#EEF2FF', paragraphs: [createParagraph('', { align: 'center', runs: [{ text: '항목', bold: true, color: '#312E81' }] })] },
              { colSpan: 1, rowSpan: 1, bgColor: '#EEF2FF', paragraphs: [createParagraph('', { align: 'center', runs: [{ text: '지원 범위', bold: true, color: '#312E81' }] })] },
              { colSpan: 1, rowSpan: 1, bgColor: '#EEF2FF', paragraphs: [createParagraph('', { align: 'center', runs: [{ text: '비고', bold: true, color: '#312E81' }] })] },
            ],
          },
          {
            cells: [
              { colSpan: 1, rowSpan: 1, paragraphs: [createParagraph('', { runs: [{ text: '.hwpx (OWPML)', bold: true }] })] },
              { colSpan: 1, rowSpan: 1, paragraphs: [createParagraph('열기 / 편집 / 표준 저장')] },
              { colSpan: 1, rowSpan: 1, paragraphs: [createParagraph('KS X 6101 국가표준 XML')] },
            ],
          },
          {
            cells: [
              { colSpan: 1, rowSpan: 1, paragraphs: [createParagraph('', { runs: [{ text: '.hwp (5.0 바이너리)', bold: true }] })] },
              { colSpan: 1, rowSpan: 1, paragraphs: [createParagraph('열기 / 편집 후 HWPX 저장')] },
              { colSpan: 1, rowSpan: 1, paragraphs: [createParagraph('100% 로컬 오프라인 파싱')] },
            ],
          },
        ],
      },
      createParagraph('', {
        align: 'right',
        spaceBeforePt: 8,
        runs: [{ text: '작성: Dotori All Note 클린룸 엔진', italic: true, color: '#64748B', fontSizePt: 10 }],
      }),
    ],
  };
}

function countParagraphText(p: ParagraphBlock): string {
  return p.runs.map((r) => r.text).join('');
}

export function getDocumentStats(doc: DanDocument): DocumentStats {
  let fullText = '';
  let paragraphs = 0;
  let tables = 0;
  let images = 0;

  for (const block of doc.blocks) {
    if (block.type === 'paragraph') {
      paragraphs += 1;
      fullText += (fullText ? '\n' : '') + countParagraphText(block);
    } else if (block.type === 'table') {
      tables += 1;
      for (const row of block.rows) {
        for (const cell of row.cells) {
          for (const cp of cell.paragraphs) {
            paragraphs += 1;
            fullText += (fullText ? '\n' : '') + countParagraphText(cp);
          }
        }
      }
    } else if (block.type === 'image') {
      images += 1;
    }
  }

  const chars = fullText.length;
  const charsNoSpace = fullText.replace(/\s+/g, '').length;
  const trimmed = fullText.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;

  return { chars, charsNoSpace, words, paragraphs, tables, images };
}

export function documentToPlainText(doc: DanDocument): string {
  const lines: string[] = [];
  for (const block of doc.blocks) {
    if (block.type === 'paragraph') {
      lines.push(countParagraphText(block));
    } else if (block.type === 'table') {
      for (const row of block.rows) {
        const cellTexts = row.cells.map((cell) =>
          cell.paragraphs.map((p) => countParagraphText(p)).join(' ')
        );
        lines.push(cellTexts.join('\t'));
      }
    }
  }
  return lines.join('\n');
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderRunsHtml(runs: TextRun[]): string {
  if (!runs.length) return '<br>';
  const joined = runs.map((r) => r.text).join('');
  if (!joined) return '<br>';

  return runs
    .map((run) => {
      if (!run.text) return '';
      const styles: string[] = [];
      if (run.fontSizePt) styles.push(`font-size: ${run.fontSizePt}pt`);
      if (run.fontFamily) styles.push(`font-family: ${escapeHtml(run.fontFamily)}`);
      if (run.color) styles.push(`color: ${escapeHtml(run.color)}`);
      if (run.bgColor) styles.push(`background-color: ${escapeHtml(run.bgColor)}`);
      if (run.bold) styles.push('font-weight: 700');
      if (run.italic) styles.push('font-style: italic');
      const decos: string[] = [];
      if (run.underline) decos.push('underline');
      if (run.strike) decos.push('line-through');
      if (decos.length) styles.push(`text-decoration: ${decos.join(' ')}`);

      const escaped = escapeHtml(run.text).replace(/\n/g, '<br>').replace(/\t/g, '&nbsp;&nbsp;&nbsp;&nbsp;');
      if (styles.length === 0) return escaped;
      return `<span style="${styles.join('; ')}">${escaped}</span>`;
    })
    .join('');
}

function renderParagraphHtml(p: ParagraphBlock, insideList = false): string {
  const styles: string[] = [];
  if (p.align && p.align !== 'left') styles.push(`text-align: ${p.align}`);
  if (p.lineHeight) styles.push(`line-height: ${p.lineHeight}`);
  if (p.spaceBeforePt) styles.push(`margin-top: ${p.spaceBeforePt}pt`);
  if (p.spaceAfterPt) styles.push(`margin-bottom: ${p.spaceAfterPt}pt`);

  const styleAttr = styles.length ? ` style="${styles.join('; ')}"` : '';
  const inner = renderRunsHtml(p.runs);

  if (insideList) {
    return `<li${styleAttr}>${inner}</li>`;
  }
  if (p.headingLevel === 1) return `<h1${styleAttr}>${inner}</h1>`;
  if (p.headingLevel === 2) return `<h2${styleAttr}>${inner}</h2>`;
  if (p.headingLevel === 3) return `<h3${styleAttr}>${inner}</h3>`;
  return `<p${styleAttr}>${inner}</p>`;
}

export function documentToHtml(doc: DanDocument): string {
  const parts: string[] = [];
  let i = 0;

  while (i < doc.blocks.length) {
    const block = doc.blocks[i];
    if (block.type === 'paragraph') {
      if (block.listType === 'bullet' || block.listType === 'ordered') {
        const listType = block.listType;
        const tag = listType === 'bullet' ? 'ul' : 'ol';
        const items: string[] = [];
        while (
          i < doc.blocks.length &&
          doc.blocks[i].type === 'paragraph' &&
          (doc.blocks[i] as ParagraphBlock).listType === listType
        ) {
          items.push(renderParagraphHtml(doc.blocks[i] as ParagraphBlock, true));
          i += 1;
        }
        parts.push(`<${tag}>${items.join('')}</${tag}>`);
        continue;
      }
      parts.push(renderParagraphHtml(block));
    } else if (block.type === 'table') {
      const colgroup = block.colWidthsPct?.length
        ? `<colgroup>${block.colWidthsPct.map((w) => `<col style="width: ${w}%">`).join('')}</colgroup>`
        : '';
      const rowsHtml = block.rows
        .map((row) => {
          const cellsHtml = row.cells
            .map((cell) => {
              const attrs: string[] = [];
              if (cell.colSpan > 1) attrs.push(`colspan="${cell.colSpan}"`);
              if (cell.rowSpan > 1) attrs.push(`rowspan="${cell.rowSpan}"`);
              if (cell.bgColor) attrs.push(`style="background-color: ${escapeHtml(cell.bgColor)}"`);
              const cellBody = cell.paragraphs.length
                ? cell.paragraphs.map((p) => renderParagraphHtml(p)).join('')
                : '<p><br></p>';
              return `<td${attrs.length ? ' ' + attrs.join(' ') : ''}>${cellBody}</td>`;
            })
            .join('');
          return `<tr>${cellsHtml}</tr>`;
        })
        .join('');
      parts.push(`<table>${colgroup}<tbody>${rowsHtml}</tbody></table>`);
    } else if (block.type === 'image') {
      const attrs: string[] = [`src="${escapeHtml(block.dataUrl)}"`];
      if (block.alt) attrs.push(`alt="${escapeHtml(block.alt)}"`);
      const imgStyles: string[] = ['max-width: 100%', 'height: auto'];
      if (block.widthPx) imgStyles.push(`width: ${block.widthPx}px`);
      attrs.push(`style="${imgStyles.join('; ')}"`);
      parts.push(`<p><img ${attrs.join(' ')} /></p>`);
    }
    i += 1;
  }

  return parts.join('\n') || '<p><br></p>';
}

function rgbToHex(color: string): string | undefined {
  const trimmed = color.trim();
  if (!trimmed || trimmed === 'transparent' || trimmed === 'inherit' || trimmed === 'initial') {
    return undefined;
  }
  if (trimmed.startsWith('#')) {
    if (trimmed.length === 4) {
      return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`.toUpperCase();
    }
    return trimmed.toUpperCase();
  }
  const m = trimmed.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (m) {
    if (m[4] !== undefined && parseFloat(m[4]) === 0) return undefined;
    const hex = (n: string) => Number(n).toString(16).padStart(2, '0').toUpperCase();
    return `#${hex(m[1])}${hex(m[2])}${hex(m[3])}`;
  }
  return trimmed;
}

function parseFontSizePt(val: string): number | undefined {
  if (!val) return undefined;
  const ptMatch = val.match(/^([\d.]+)\s*pt$/i);
  if (ptMatch) return parseFloat(ptMatch[1]);
  const pxMatch = val.match(/^([\d.]+)\s*px$/i);
  if (pxMatch) return Math.round((parseFloat(pxMatch[1]) * 0.75) * 10) / 10;
  return undefined;
}

function parseRunsFromNode(node: Node, inherited: Omit<TextRun, 'text'> = {}): TextRun[] {
  if (node.nodeType === 3) {
    const txt = (node.textContent ?? '').replace(/\u00a0/g, ' ');
    if (!txt) return [];
    return [{ text: txt, ...inherited }];
  }
  if (node.nodeType !== 1) return [];

  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();
  if (tag === 'br') return [{ text: '\n', ...inherited }];
  if (tag === 'img') return [];

  const nextStyle: Omit<TextRun, 'text'> = { ...inherited };
  if (tag === 'b' || tag === 'strong') nextStyle.bold = true;
  if (tag === 'i' || tag === 'em') nextStyle.italic = true;
  if (tag === 'u') nextStyle.underline = true;
  if (tag === 's' || tag === 'strike' || tag === 'del') nextStyle.strike = true;

  if (tag === 'font') {
    const c = el.getAttribute('color');
    if (c) nextStyle.color = rgbToHex(c);
    const face = el.getAttribute('face');
    if (face) nextStyle.fontFamily = face;
  }

  const s = el.style;
  if (s) {
    if (s.fontWeight === 'bold' || Number(s.fontWeight) >= 600) nextStyle.bold = true;
    else if (s.fontWeight === 'normal') nextStyle.bold = false;

    if (s.fontStyle === 'italic') nextStyle.italic = true;
    if (s.textDecorationLine?.includes('underline') || s.textDecoration?.includes('underline')) {
      nextStyle.underline = true;
    }
    if (s.textDecorationLine?.includes('line-through') || s.textDecoration?.includes('line-through')) {
      nextStyle.strike = true;
    }
    if (s.fontSize) {
      const pt = parseFontSizePt(s.fontSize);
      if (pt) nextStyle.fontSizePt = pt;
    }
    if (s.fontFamily) nextStyle.fontFamily = s.fontFamily.replace(/['"]/g, '');
    if (s.color) {
      const hex = rgbToHex(s.color);
      if (hex) nextStyle.color = hex;
    }
    if (s.backgroundColor) {
      const bg = rgbToHex(s.backgroundColor);
      if (bg) nextStyle.bgColor = bg;
    }
  }

  const out: TextRun[] = [];
  for (const child of Array.from(el.childNodes)) {
    out.push(...parseRunsFromNode(child, nextStyle));
  }
  return out;
}

function compactRuns(runs: TextRun[]): TextRun[] {
  const filtered = runs.filter((r) => r.text.length > 0);
  if (filtered.length === 0) return [{ text: '' }];
  const merged: TextRun[] = [];
  for (const r of filtered) {
    const prev = merged[merged.length - 1];
    if (
      prev &&
      prev.bold === r.bold &&
      prev.italic === r.italic &&
      prev.underline === r.underline &&
      prev.strike === r.strike &&
      prev.fontSizePt === r.fontSizePt &&
      prev.fontFamily === r.fontFamily &&
      prev.color === r.color &&
      prev.bgColor === r.bgColor
    ) {
      prev.text += r.text;
    } else {
      merged.push({ ...r });
    }
  }
  return merged;
}

function getAlign(el: HTMLElement): ParagraphBlock['align'] {
  const align = (el.style?.textAlign || el.getAttribute('align') || '').toLowerCase();
  if (align === 'center' || align === 'right' || align === 'justify' || align === 'left') {
    return align;
  }
  return 'left';
}

function extractImagesFromElement(el: HTMLElement): ImageBlock[] {
  const imgs = Array.from(el.querySelectorAll('img'));
  return imgs
    .map((img) => {
      const src = img.getAttribute('src') || '';
      if (!src) return null;
      const mimeMatch = src.match(/^data:([^;]+);base64,/i);
      const mimeType = mimeMatch ? mimeMatch[1] : 'image/png';
      const w = parseInt(img.style.width || img.getAttribute('width') || '0', 10) || undefined;
      const h = parseInt(img.style.height || img.getAttribute('height') || '0', 10) || undefined;
      return {
        type: 'image' as const,
        id: nextBlockId('img'),
        dataUrl: src,
        mimeType,
        widthPx: w,
        heightPx: h,
        alt: img.getAttribute('alt') || undefined,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null) as ImageBlock[];
}

export function htmlToDocument(html: string, baseDoc?: DanDocument): DanDocument {
  const parser = new DOMParser();
  const parsed = parser.parseFromString(`<div>${html}</div>`, 'text/html');
  const root = parsed.body.firstElementChild ?? parsed.body;
  const blocks: DocBlock[] = [];

  const pushParagraphElement = (el: HTMLElement, listType: ParagraphBlock['listType'] = 'none') => {
    const imgs = extractImagesFromElement(el);
    const runs = compactRuns(parseRunsFromNode(el));
    const hasText = runs.some((r) => r.text.trim().length > 0 || r.text === '\n');

    if (hasText || imgs.length === 0) {
      const tag = el.tagName.toLowerCase();
      const headingLevel: 0 | 1 | 2 | 3 =
        tag === 'h1' ? 1 : tag === 'h2' ? 2 : tag === 'h3' ? 3 : 0;
      const cleanedRuns =
        runs.length === 1 && runs[0].text === '\n' ? [{ text: '' }] : runs;
      blocks.push(
        createParagraph('', {
          align: getAlign(el),
          headingLevel,
          listType,
          runs: cleanedRuns,
        })
      );
    }
    for (const img of imgs) {
      blocks.push(img);
    }
  };

  for (const child of Array.from(root.childNodes)) {
    if (child.nodeType === 3) {
      const txt = (child.textContent ?? '').trim();
      if (txt) blocks.push(createParagraph(txt));
      continue;
    }
    if (child.nodeType !== 1) continue;
    const el = child as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (tag === 'ul' || tag === 'ol') {
      const listType = tag === 'ul' ? 'bullet' : 'ordered';
      for (const li of Array.from(el.children)) {
        if (li.tagName.toLowerCase() === 'li') {
          pushParagraphElement(li as HTMLElement, listType);
        }
      }
    } else if (tag === 'table') {
      const rows: TableRow[] = [];
      const trEls = Array.from(el.querySelectorAll('tr'));
      for (const tr of trEls) {
        const cells: TableCell[] = [];
        for (const td of Array.from(tr.children)) {
          const tdTag = td.tagName.toLowerCase();
          if (tdTag !== 'td' && tdTag !== 'th') continue;
          const tdEl = td as HTMLElement;
          const colSpan = Math.max(1, parseInt(tdEl.getAttribute('colspan') || '1', 10) || 1);
          const rowSpan = Math.max(1, parseInt(tdEl.getAttribute('rowspan') || '1', 10) || 1);
          const bgColor = rgbToHex(tdEl.style?.backgroundColor || tdEl.getAttribute('bgcolor') || '');

          const cellParagraphs: ParagraphBlock[] = [];
          const innerBlocks = Array.from(tdEl.children).filter((c) =>
            ['p', 'div', 'h1', 'h2', 'h3'].includes(c.tagName.toLowerCase())
          );
          if (innerBlocks.length > 0) {
            for (const ib of innerBlocks) {
              const ibEl = ib as HTMLElement;
              const runs = compactRuns(parseRunsFromNode(ibEl));
              const cleaned = runs.length === 1 && runs[0].text === '\n' ? [{ text: '' }] : runs;
              cellParagraphs.push(
                createParagraph('', {
                  align: getAlign(ibEl),
                  runs: cleaned,
                })
              );
            }
          } else {
            const runs = compactRuns(parseRunsFromNode(tdEl));
            const cleaned = runs.length === 1 && runs[0].text === '\n' ? [{ text: '' }] : runs;
            cellParagraphs.push(createParagraph('', { runs: cleaned }));
          }

          cells.push({
            colSpan,
            rowSpan,
            bgColor,
            paragraphs: cellParagraphs,
          });
        }
        if (cells.length > 0) rows.push({ cells });
      }
      if (rows.length > 0) {
        blocks.push({
          type: 'table',
          id: nextBlockId('tbl'),
          rows,
        });
      }
    } else if (tag === 'img') {
      const imgs = extractImagesFromElement(el.parentElement ?? el);
      if (imgs.length > 0) {
        const src = el.getAttribute('src') || '';
        const mimeMatch = src.match(/^data:([^;]+);base64,/i);
        blocks.push({
          type: 'image',
          id: nextBlockId('img'),
          dataUrl: src,
          mimeType: mimeMatch ? mimeMatch[1] : 'image/png',
          alt: el.getAttribute('alt') || undefined,
        });
      }
    } else {
      pushParagraphElement(el);
    }
  }

  if (blocks.length === 0) {
    blocks.push(createParagraph(''));
  }

  return {
    title: baseDoc?.title ?? '제목 없는 문서',
    sourceFormat: baseDoc?.sourceFormat ?? 'new',
    sourceFileName: baseDoc?.sourceFileName ?? 'Untitled.hwpx',
    pageSetup: baseDoc?.pageSetup ? { ...baseDoc.pageSetup } : { ...DEFAULT_PAGE_SETUP },
    blocks,
    warnings: baseDoc?.warnings ? [...baseDoc.warnings] : [],
    metadata: baseDoc?.metadata ? { ...baseDoc.metadata } : {},
  };
}

import {
  createParagraph,
  DanDocument,
  DEFAULT_PAGE_SETUP,
  DocBlock,
  documentToHtml,
  htmlToDocument,
  ParagraphBlock,
  TextRun,
} from '../model';

function parseInlineMarkdownRuns(line: string): TextRun[] {
  const runs: TextRun[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|~~[^~]+~~)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      runs.push({ text: line.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      runs.push({ text: token.slice(2, -2), bold: true });
    } else if (token.startsWith('*') && token.endsWith('*')) {
      runs.push({ text: token.slice(1, -1), italic: true });
    } else if (token.startsWith('~~') && token.endsWith('~~')) {
      runs.push({ text: token.slice(2, -2), strike: true });
    } else if (token.startsWith('`') && token.endsWith('`')) {
      runs.push({ text: token.slice(1, -1), fontFamily: 'monospace', bgColor: '#F1F5F9' });
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    runs.push({ text: line.slice(lastIndex) });
  }
  return runs.length > 0 ? runs : [{ text: line }];
}

export function parseMarkdown(text: string, fileName = 'document.md'): DanDocument {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks: DocBlock[] = [];

  for (const rawLine of lines) {
    const h3 = rawLine.match(/^###\s+(.+)$/);
    if (h3) {
      blocks.push(
        createParagraph('', {
          headingLevel: 3,
          runs: parseInlineMarkdownRuns(h3[1]).map((r) => ({ ...r, bold: true, fontSizePt: 12 })),
        })
      );
      continue;
    }
    const h2 = rawLine.match(/^##\s+(.+)$/);
    if (h2) {
      blocks.push(
        createParagraph('', {
          headingLevel: 2,
          runs: parseInlineMarkdownRuns(h2[1]).map((r) => ({ ...r, bold: true, fontSizePt: 14 })),
        })
      );
      continue;
    }
    const h1 = rawLine.match(/^#\s+(.+)$/);
    if (h1) {
      blocks.push(
        createParagraph('', {
          headingLevel: 1,
          runs: parseInlineMarkdownRuns(h1[1]).map((r) => ({ ...r, bold: true, fontSizePt: 18 })),
        })
      );
      continue;
    }
    const bullet = rawLine.match(/^[-*+]\s+(.+)$/);
    if (bullet) {
      blocks.push(
        createParagraph('', {
          listType: 'bullet',
          runs: parseInlineMarkdownRuns(bullet[1]),
        })
      );
      continue;
    }
    const ordered = rawLine.match(/^\d+\.\s+(.+)$/);
    if (ordered) {
      blocks.push(
        createParagraph('', {
          listType: 'ordered',
          runs: parseInlineMarkdownRuns(ordered[1]),
        })
      );
      continue;
    }

    blocks.push(
      createParagraph('', {
        runs: rawLine ? parseInlineMarkdownRuns(rawLine) : [{ text: '' }],
      })
    );
  }

  return {
    title: fileName.replace(/\.(md|markdown)$/i, '') || 'Markdown 문서',
    sourceFormat: 'md',
    sourceFileName: fileName,
    pageSetup: { ...DEFAULT_PAGE_SETUP },
    blocks: blocks.length > 0 ? blocks : [createParagraph('')],
    warnings: [],
    metadata: {},
  };
}

function formatRunsToMarkdown(runs: TextRun[], isHeading = false): string {
  return runs
    .map((r) => {
      if (!r.text) return '';
      let out = r.text;
      if (r.bold && !isHeading) out = `**${out}**`;
      if (r.italic) out = `*${out}*`;
      if (r.strike) out = `~~${out}~~`;
      return out;
    })
    .join('');
}

export function documentToMarkdown(doc: DanDocument): string {
  const lines: string[] = [];
  let orderedIdx = 1;

  for (const blk of doc.blocks) {
    if (blk.type === 'paragraph') {
      const isHeading = (blk.headingLevel ?? 0) > 0;
      const content = formatRunsToMarkdown(blk.runs, isHeading);
      if (blk.listType === 'ordered') {
        lines.push(`${orderedIdx}. ${content}`);
        orderedIdx += 1;
        continue;
      }
      orderedIdx = 1;
      if (blk.listType === 'bullet') {
        lines.push(`- ${content}`);
      } else if (blk.headingLevel === 1) {
        lines.push(`# ${content}`);
      } else if (blk.headingLevel === 2) {
        lines.push(`## ${content}`);
      } else if (blk.headingLevel === 3) {
        lines.push(`### ${content}`);
      } else {
        lines.push(content);
      }
    } else if (blk.type === 'table') {
      orderedIdx = 1;
      blk.rows.forEach((row, rIdx) => {
        const cols = row.cells.map((c) =>
          c.paragraphs
            .map((p: ParagraphBlock) => formatRunsToMarkdown(p.runs))
            .join(' ')
            .replace(/\|/g, '\\|')
            .trim()
        );
        lines.push(`| ${cols.join(' | ')} |`);
        if (rIdx === 0) {
          lines.push(`| ${cols.map(() => '---').join(' | ')} |`);
        }
      });
      lines.push('');
    } else if (blk.type === 'image') {
      orderedIdx = 1;
      lines.push(`![${blk.alt ?? 'image'}](${blk.dataUrl})`);
    }
  }

  return lines.join('\n');
}

export function parsePlainText(text: string, fileName = 'document.txt'): DanDocument {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks: DocBlock[] = lines.map((l) => createParagraph(l));
  return {
    title: fileName.replace(/\.txt$/i, '') || '텍스트 문서',
    sourceFormat: 'txt',
    sourceFileName: fileName,
    pageSetup: { ...DEFAULT_PAGE_SETUP },
    blocks: blocks.length > 0 ? blocks : [createParagraph('')],
    warnings: [],
    metadata: {},
  };
}

export function parseHtmlFile(html: string, fileName = 'document.html'): DanDocument {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const innerHtml = bodyMatch ? bodyMatch[1] : html;
  const doc = htmlToDocument(innerHtml);
  return {
    ...doc,
    title: fileName.replace(/\.html?$/i, '') || 'HTML 문서',
    sourceFormat: 'html',
    sourceFileName: fileName,
  };
}

export function documentToStandaloneHtml(doc: DanDocument): string {
  const bodyHtml = documentToHtml(doc);
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
<title>${doc.title.replace(/</g, '&lt;')}</title>
<style>
  body { font-family: 'Pretendard', 'Malgun Gothic', sans-serif; background: #f8fafc; margin: 0; padding: 32px; color: #0f172a; }
  .sheet { max-width: ${doc.pageSetup.widthMm}mm; min-height: ${doc.pageSetup.heightMm}mm; margin: 0 auto; background: #fff; padding: ${doc.pageSetup.marginTopMm}mm ${doc.pageSetup.marginRightMm}mm ${doc.pageSetup.marginBottomMm}mm ${doc.pageSetup.marginLeftMm}mm; box-shadow: 0 4px 20px rgba(0,0,0,0.08); box-sizing: border-box; line-height: 1.65; }
  h1 { font-size: 18pt; margin: 0.4em 0; }
  h2 { font-size: 14pt; margin: 0.4em 0; }
  h3 { font-size: 12pt; margin: 0.35em 0; }
  p { margin: 0.25em 0; font-size: 10.5pt; }
  table { width: 100%; border-collapse: collapse; margin: 8px 0; }
  td, th { border: 1px solid #cbd5e1; padding: 6px 8px; vertical-align: top; }
  img { max-width: 100%; height: auto; }
</style>
</head>
<body>
<div class="sheet">
${bodyHtml}
</div>
</body>
</html>`;
}

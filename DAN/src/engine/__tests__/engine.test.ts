import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import {
  createParagraph,
  createSampleDocument,
  documentToHtml,
  documentToMarkdown,
  documentToPlainText,
  documentToStandaloneHtml,
  getDocumentStats,
  htmlToDocument,
  openDocumentFile,
  parseHtmlFile,
  parseHwp5,
  parseHwpx,
  parseMarkdown,
  parsePlainText,
  TableBlock,
  writeHwpx,
} from '../index';

const FIXTURES_DIR = path.resolve(process.cwd(), 'test-fixtures');

function loadFixture(name: string): Uint8Array {
  const full = path.join(FIXTURES_DIR, name);
  return new Uint8Array(fs.readFileSync(full));
}

// 1x1 valid PNG pixel
const TINY_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

describe('Dotori All Note Clean-Room Document Engine', () => {
  it('parses real SimpleTable.hwpx and preserves table structure', async () => {
    const buf = loadFixture('SimpleTable.hwpx');
    const doc = await openDocumentFile('SimpleTable.hwpx', buf);
    const stats = getDocumentStats(doc);

    expect(doc.sourceFormat).toBe('hwpx');
    expect(stats.tables).toBeGreaterThanOrEqual(1);
    const tbl = doc.blocks.find((b): b is TableBlock => b.type === 'table');
    expect(tbl).toBeDefined();
    expect(tbl!.rows.length).toBeGreaterThanOrEqual(1);
    expect(tbl!.rows[0].cells.length).toBeGreaterThanOrEqual(1);
  });

  it('parses real SimplePicture.hwpx and extracts embedded base64 image', async () => {
    const buf = loadFixture('SimplePicture.hwpx');
    const doc = await parseHwpx(buf, 'SimplePicture.hwpx');
    const stats = getDocumentStats(doc);

    expect(stats.images).toBeGreaterThanOrEqual(1);
    const imgBlock = doc.blocks.find((b) => b.type === 'image');
    expect(imgBlock).toBeDefined();
    if (imgBlock && imgBlock.type === 'image') {
      expect(imgBlock.dataUrl.startsWith('data:image/')).toBe(true);
    }
  });

  it('parses real PageSize_Margin.hwpx, HeaderFooter.hwpx, and blank.hwpx', async () => {
    const pageDoc = await parseHwpx(loadFixture('PageSize_Margin.hwpx'), 'PageSize_Margin.hwpx');
    expect(pageDoc.pageSetup.widthMm).toBeGreaterThan(50);
    expect(pageDoc.pageSetup.heightMm).toBeGreaterThan(50);

    const hfDoc = await parseHwpx(loadFixture('HeaderFooter.hwpx'), 'HeaderFooter.hwpx');
    expect(hfDoc.blocks.length).toBeGreaterThanOrEqual(1);

    const blankDoc = await parseHwpx(loadFixture('blank.hwpx'), 'blank.hwpx');
    expect(blankDoc.blocks.length).toBeGreaterThanOrEqual(1);
  });

  it('performs full Korean rich-document HWPX round-trip (write -> verify ZIP/XML -> re-parse)', async () => {
    const sample = createSampleDocument();
    sample.blocks.push({
      type: 'image',
      id: 'img_test',
      dataUrl: TINY_PNG_DATA_URL,
      mimeType: 'image/png',
      widthPx: 120,
      heightPx: 80,
      alt: 'tiny-pixel',
    });

    const hwpxBytes = await writeHwpx(sample);

    // Inspect raw ZIP structure & mimetype STORE requirement
    const zip = await JSZip.loadAsync(hwpxBytes);
    const mimetypeFile = zip.file('mimetype');
    expect(mimetypeFile).not.toBeNull();
    expect(await mimetypeFile!.async('string')).toBe('application/hwp+zip');
    expect(zip.file('version.xml')).not.toBeNull();
    expect(zip.file('META-INF/container.xml')).not.toBeNull();
    expect(zip.file('Contents/content.hpf')).not.toBeNull();
    expect(zip.file('Contents/header.xml')).not.toBeNull();
    expect(zip.file('Contents/section0.xml')).not.toBeNull();

    const reparsed = await parseHwpx(hwpxBytes, 'roundtrip.hwpx');
    const plain = documentToPlainText(reparsed);
    const stats = getDocumentStats(reparsed);

    expect(plain).toContain('2026년도 도토리 툴즈 업무 협조 안내문');
    expect(plain).toContain('Dotori All Note (DAN)');
    expect(plain).toContain('.hwpx (OWPML)');
    expect(stats.tables).toBe(1);
    expect(stats.images).toBe(1);
  });

  it('edits real SimpleTable.hwpx, saves back to HWPX, and verifies persisted edit', async () => {
    const doc = await parseHwpx(loadFixture('SimpleTable.hwpx'), 'SimpleTable.hwpx');
    const tbl = doc.blocks.find((b): b is TableBlock => b.type === 'table');
    expect(tbl).toBeDefined();

    tbl!.rows[0].cells[0].paragraphs = [
      createParagraph('도토리 올노트 편집 테스트 셀', {
        runs: [{ text: '도토리 올노트 편집 테스트 셀', bold: true, color: '#4F46E5' }],
      }),
    ];

    const outBytes = await writeHwpx(doc);
    const reparsed = await parseHwpx(outBytes, 'edited-table.hwpx');
    const reparsedPlain = documentToPlainText(reparsed);

    expect(reparsedPlain).toContain('도토리 올노트 편집 테스트 셀');
    expect(getDocumentStats(reparsed).tables).toBeGreaterThanOrEqual(1);
  });

  it('parses real changing-paragraph-text.hwp and converts .hwp -> .hwpx cleanly', async () => {
    const hwpDoc = await openDocumentFile(
      'changing-paragraph-text.hwp',
      loadFixture('changing-paragraph-text.hwp')
    );
    expect(hwpDoc.sourceFormat).toBe('hwp');
    expect(hwpDoc.metadata.originalHwpVersion).toBeTruthy();

    const hwpText = documentToPlainText(hwpDoc);
    expect(hwpText.trim().length).toBeGreaterThan(0);

    // Convert to HWPX and verify text parity
    const hwpxBytes = await writeHwpx(hwpDoc);
    const converted = await parseHwpx(hwpxBytes, 'converted.hwpx');
    expect(documentToPlainText(converted).trim()).toBe(hwpText.trim());
  });

  it('parses real picture.hwp and extracts embedded image without crashing', async () => {
    const picDoc = await parseHwp5(loadFixture('picture.hwp'), 'picture.hwp');
    const stats = getDocumentStats(picDoc);
    expect(picDoc.sourceFormat).toBe('hwp');
    expect(stats.images).toBeGreaterThanOrEqual(1);
  });

  it('parses real blank.hwp cleanly and detects distribution.hwp protection gracefully', async () => {
    const blankHwp = await parseHwp5(loadFixture('blank.hwp'), 'blank.hwp');
    expect(blankHwp.sourceFormat).toBe('hwp');
    expect(blankHwp.blocks.length).toBeGreaterThanOrEqual(1);

    const distHwp = await parseHwp5(loadFixture('distribution.hwp'), 'distribution.hwp');
    expect(distHwp.sourceFormat).toBe('hwp');
    expect(distHwp.warnings.length).toBeGreaterThanOrEqual(1);
  });

  it('round-trips DanDocument <-> HTML preserving headings, spans, tables, and images', () => {
    const sample = createSampleDocument();
    sample.blocks.push({
      type: 'image',
      id: 'img_html',
      dataUrl: TINY_PNG_DATA_URL,
      mimeType: 'image/png',
      widthPx: 90,
      alt: 'pixel',
    });

    const html = documentToHtml(sample);
    const back = htmlToDocument(html, sample);
    const backStats = getDocumentStats(back);

    expect(documentToPlainText(back)).toContain('2026년도 도토리 툴즈 업무 협조 안내문');
    expect(backStats.tables).toBe(1);
    expect(backStats.images).toBe(1);
  });

  it('supports Markdown, Plain Text, and Standalone HTML import/export', () => {
    const md = '# 제목 테스트\n\n본문 **굵게** 그리고 *기울임*\n\n- 항목 1\n- 항목 2';
    const mdDoc = parseMarkdown(md, 'note.md');
    expect(documentToPlainText(mdDoc)).toContain('제목 테스트');
    const exportedMd = documentToMarkdown(mdDoc);
    expect(exportedMd).toContain('# 제목 테스트');
    expect(exportedMd).toContain('**굵게**');

    const txtDoc = parsePlainText('첫 줄\n둘째 줄', 'plain.txt');
    expect(documentToPlainText(txtDoc)).toBe('첫 줄\n둘째 줄');

    const htmlStr = documentToStandaloneHtml(mdDoc);
    const reparsedHtml = parseHtmlFile(htmlStr, 'note.html');
    expect(documentToPlainText(reparsedHtml)).toContain('제목 테스트');
  });
});

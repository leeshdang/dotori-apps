export * from './model';
export * from './utils';
export { parseHwpx } from './hwpx/hwpxParser';
export { writeHwpx } from './hwpx/hwpxWriter';
export { parseHwp5 } from './hwp/hwp5Parser';
export { isOle2Buffer, readOle2Streams } from './hwp/ole2Reader';
export {
  parseMarkdown,
  documentToMarkdown,
  parsePlainText,
  parseHtmlFile,
  documentToStandaloneHtml,
} from './formats/otherFormats';

import { parseHtmlFile, parseMarkdown, parsePlainText } from './formats/otherFormats';
import { parseHwp5 } from './hwp/hwp5Parser';
import { isOle2Buffer } from './hwp/ole2Reader';
import { parseHwpx } from './hwpx/hwpxParser';
import { DanDocument } from './model';

function isZipBuffer(buf: Uint8Array): boolean {
  return buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04;
}

export async function openDocumentFile(
  fileName: string,
  buffer: Uint8Array
): Promise<DanDocument> {
  const lower = fileName.toLowerCase();

  if (lower.endsWith('.hwpx') || isZipBuffer(buffer)) {
    return parseHwpx(buffer, fileName);
  }
  if (lower.endsWith('.hwp') || isOle2Buffer(buffer)) {
    return parseHwp5(buffer, fileName);
  }

  const text = new TextDecoder('utf-8').decode(buffer);
  if (lower.endsWith('.md') || lower.endsWith('.markdown')) {
    return parseMarkdown(text, fileName);
  }
  if (lower.endsWith('.html') || lower.endsWith('.htm')) {
    return parseHtmlFile(text, fileName);
  }
  return parsePlainText(text, fileName);
}

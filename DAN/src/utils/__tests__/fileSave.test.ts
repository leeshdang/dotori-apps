import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  extractDirectory,
  openFileWithDialog,
  resolvePreferredDirectory,
  sanitizeFileName,
  saveFileWithDialog,
} from '../fileSave';

describe('fileSave & persistent Explorer directory helpers', () => {
  const win = window as unknown as {
    dotoriNative?: {
      saveFilePrompt?: ReturnType<typeof vi.fn>;
      openFilePrompt?: ReturnType<typeof vi.fn>;
    };
    showSaveFilePicker?: ReturnType<typeof vi.fn>;
  };

  afterEach(() => {
    delete win.dotoriNative;
    delete win.showSaveFilePicker;
  });

  it('resolves preferred Explorer directory in strict priority: lastSavedDir > openedFileDir > default', () => {
    expect(resolvePreferredDirectory(undefined, undefined)).toBeUndefined();
    expect(resolvePreferredDirectory(undefined, 'D:\\Work\\Opened')).toBe('D:\\Work\\Opened');
    expect(resolvePreferredDirectory('D:\\Work\\Saved', 'D:\\Work\\Opened')).toBe('D:\\Work\\Saved');
  });

  it('extracts directory and sanitizes file names cleanly', () => {
    expect(extractDirectory('D:\\Docs\\Sample\\test.hwpx')).toBe('D:\\Docs\\Sample');
    expect(extractDirectory('/tmp/notes/a.md')).toBe('/tmp/notes');
    expect(extractDirectory('test.hwpx')).toBeUndefined();
    expect(sanitizeFileName('공문서: 2026/12/13*?.hwpx')).toBe('공문서_ 2026_12_13__.hwpx');
  });

  it('uses DotoriHost native saveFilePrompt with initialDirectory and sanitized defaultName', async () => {
    const savePromptMock = vi.fn().mockResolvedValue({
      success: true,
      filePath: 'D:\\Documents\\SavedFolder\\테스트문서.hwpx',
    });
    win.dotoriNative = { saveFilePrompt: savePromptMock };

    const res = await saveFileWithDialog({
      fileName: '테스트/문서.hwpx',
      data: new Uint8Array([80, 75, 3, 4]),
      mimeType: 'application/hwp+zip',
      extension: '.hwpx',
      description: 'HWPX 문서',
      initialDirectory: 'D:\\Documents\\SavedFolder',
    });

    expect(savePromptMock).toHaveBeenCalledTimes(1);
    const callArg = savePromptMock.mock.calls[0][0];
    expect(callArg.defaultName).toBe('테스트_문서.hwpx');
    expect(callArg.initialDirectory).toBe('D:\\Documents\\SavedFolder');
    expect(callArg.filter).toBe('HWPX 문서 (*.hwpx)|*.hwpx|모든 파일 (*.*)|*.*');
    expect(callArg.data).toBe('data:application/hwp+zip;base64,UEsDBA==');
    expect(res).toEqual({
      saved: true,
      filePath: 'D:\\Documents\\SavedFolder\\테스트문서.hwpx',
    });

    savePromptMock.mockResolvedValueOnce({ cancelled: true });
    const cancelledRes = await saveFileWithDialog({
      fileName: '취소.html',
      data: '<h1>안녕</h1>',
      mimeType: 'text/html;charset=utf-8',
      extension: '.html',
      description: 'HTML 문서',
    });
    expect(cancelledRes).toEqual({ saved: false, cancelled: true });
  });

  it('uses DotoriHost native openFilePrompt with initialDirectory and decodes Base64 payload', async () => {
    const openPromptMock = vi.fn().mockResolvedValue({
      success: true,
      filePath: 'D:\\Samples\\demo.hwpx',
      fileName: 'demo.hwpx',
      directory: 'D:\\Samples',
      data: 'data:application/octet-stream;base64,UEsDBA==',
    });
    win.dotoriNative = { openFilePrompt: openPromptMock };

    const res = await openFileWithDialog({
      title: '문서 열기',
      filter: 'HWPX (*.hwpx)|*.hwpx',
      initialDirectory: 'D:\\Samples',
    });

    expect(openPromptMock).toHaveBeenCalledWith({
      title: '문서 열기',
      filter: 'HWPX (*.hwpx)|*.hwpx',
      initialDirectory: 'D:\\Samples',
    });
    expect(res?.opened).toBe(true);
    expect(res?.directory).toBe('D:\\Samples');
    expect(res?.fileName).toBe('demo.hwpx');
    expect(Array.from(res?.bytes ?? [])).toEqual([80, 75, 3, 4]);
  });

  it('uses browser showSaveFilePicker when dotoriNative is absent and handles AbortError', async () => {
    const writeMock = vi.fn().mockResolvedValue(undefined);
    const closeMock = vi.fn().mockResolvedValue(undefined);
    const pickerMock = vi.fn().mockResolvedValue({
      name: 'picked.md',
      createWritable: vi.fn().mockResolvedValue({
        write: writeMock,
        close: closeMock,
      }),
    });
    win.showSaveFilePicker = pickerMock;

    const res = await saveFileWithDialog({
      fileName: 'note.md',
      data: '# 제목',
      mimeType: 'text/markdown;charset=utf-8',
      extension: '.md',
      description: 'Markdown 문서',
    });

    expect(pickerMock).toHaveBeenCalledTimes(1);
    expect(writeMock).toHaveBeenCalledTimes(1);
    expect(closeMock).toHaveBeenCalledTimes(1);
    expect(res).toEqual({ saved: true, filePath: 'picked.md' });

    const abortErr = new Error('User cancelled');
    abortErr.name = 'AbortError';
    pickerMock.mockRejectedValueOnce(abortErr);

    const cancelledRes = await saveFileWithDialog({
      fileName: 'note.txt',
      data: 'text',
      mimeType: 'text/plain',
      extension: '.txt',
      description: '텍스트 파일',
    });
    expect(cancelledRes).toEqual({ saved: false, cancelled: true });
  });
});

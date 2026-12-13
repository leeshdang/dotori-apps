import { base64ToUint8, uint8ToBase64 } from '../engine/utils';

export const LAST_SAVED_DIR_STORAGE_KEY = 'dan_last_saved_dir';

export interface SaveFileOptions {
  fileName: string;
  data: Uint8Array | string;
  mimeType: string;
  extension: string;
  description: string;
  initialDirectory?: string;
}

export interface SaveFileResult {
  saved: boolean;
  cancelled?: boolean;
  filePath?: string;
}

export interface OpenFileDialogOptions {
  title?: string;
  filter: string;
  initialDirectory?: string;
}

export interface OpenFileDialogResult {
  opened: boolean;
  cancelled?: boolean;
  filePath?: string;
  fileName?: string;
  directory?: string;
  bytes?: Uint8Array;
}

interface DotoriNativeBridge {
  saveFilePrompt?: (options: {
    defaultName: string;
    filter: string;
    data: string;
    initialDirectory?: string;
  }) => Promise<{ success?: boolean; filePath?: string; cancelled?: boolean; error?: string }>;
  openFilePrompt?: (options: {
    title?: string;
    filter: string;
    initialDirectory?: string;
  }) => Promise<{
    success?: boolean;
    filePath?: string;
    fileName?: string;
    directory?: string;
    data?: string;
    cancelled?: boolean;
    error?: string;
  }>;
}

interface SaveFilePickerHandle {
  name: string;
  createWritable: () => Promise<{
    write: (data: Uint8Array) => Promise<void>;
    close: () => Promise<void>;
  }>;
}

export function sanitizeFileName(name: string): string {
  const cleaned = name.replace(/[\\/:*?"<>|]/g, '_').trim();
  return cleaned || 'document';
}

export function extractDirectory(filePath?: string): string | undefined {
  if (!filePath) return undefined;
  const normalized = filePath.trim();
  const lastSep = Math.max(normalized.lastIndexOf('\\'), normalized.lastIndexOf('/'));
  if (lastSep <= 0) return undefined;
  return normalized.slice(0, lastSep);
}

export function getStoredLastSavedDir(): string | undefined {
  try {
    const val = localStorage.getItem(LAST_SAVED_DIR_STORAGE_KEY);
    return val && val.trim() ? val.trim() : undefined;
  } catch {
    return undefined;
  }
}

export function setStoredLastSavedDir(dir: string): void {
  try {
    if (dir && dir.trim()) {
      localStorage.setItem(LAST_SAVED_DIR_STORAGE_KEY, dir.trim());
    }
  } catch {
    // ignore storage errors
  }
}

export function resolvePreferredDirectory(
  lastSavedDir?: string,
  openedFileDir?: string
): string | undefined {
  if (lastSavedDir && lastSavedDir.trim()) return lastSavedDir.trim();
  if (openedFileDir && openedFileDir.trim()) return openedFileDir.trim();
  return undefined;
}

export async function openFileWithDialog(
  opts: OpenFileDialogOptions
): Promise<OpenFileDialogResult | null> {
  const win = window as unknown as { dotoriNative?: DotoriNativeBridge };
  if (!win.dotoriNative || typeof win.dotoriNative.openFilePrompt !== 'function') {
    return null;
  }

  const res = await win.dotoriNative.openFilePrompt({
    title: opts.title,
    filter: opts.filter,
    initialDirectory: opts.initialDirectory,
  });

  if (res?.cancelled) {
    return { opened: false, cancelled: true };
  }
  if (res?.error) {
    throw new Error(res.error);
  }
  if (!res?.data || !res?.fileName) {
    return { opened: false, cancelled: true };
  }

  const commaIdx = res.data.indexOf(',');
  const b64 = commaIdx >= 0 ? res.data.slice(commaIdx + 1) : res.data;
  const bytes = base64ToUint8(b64);

  return {
    opened: true,
    filePath: res.filePath,
    fileName: res.fileName,
    directory: res.directory || extractDirectory(res.filePath),
    bytes,
  };
}

export async function saveFileWithDialog(opts: SaveFileOptions): Promise<SaveFileResult> {
  const bytes =
    typeof opts.data === 'string' ? new TextEncoder().encode(opts.data) : opts.data;
  const baseMime = opts.mimeType.split(';')[0].trim();
  const dataUrl = `data:${baseMime};base64,${uint8ToBase64(bytes)}`;
  const safeName = sanitizeFileName(opts.fileName);

  const win = window as unknown as {
    dotoriNative?: DotoriNativeBridge;
    showSaveFilePicker?: (options: {
      suggestedName?: string;
      types?: Array<{ description?: string; accept: Record<string, string[]> }>;
    }) => Promise<SaveFilePickerHandle>;
  };

  // Tier 1: DotoriHost WebView2 Native SaveFileDialog
  if (win.dotoriNative && typeof win.dotoriNative.saveFilePrompt === 'function') {
    const filter = `${opts.description} (*${opts.extension})|*${opts.extension}|모든 파일 (*.*)|*.*`;
    const res = await win.dotoriNative.saveFilePrompt({
      defaultName: safeName,
      filter,
      data: dataUrl,
      initialDirectory: opts.initialDirectory,
    });
    if (res?.cancelled) {
      return { saved: false, cancelled: true };
    }
    if (res?.error) {
      throw new Error(res.error);
    }
    return {
      saved: true,
      filePath: res?.filePath || safeName,
    };
  }

  // Tier 2: Modern Browser File System Access API (Chrome / Edge)
  if (typeof win.showSaveFilePicker === 'function') {
    try {
      const handle = await win.showSaveFilePicker({
        suggestedName: safeName,
        types: [
          {
            description: opts.description,
            accept: {
              [baseMime]: [opts.extension],
            },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(bytes);
      await writable.close();
      return {
        saved: true,
        filePath: handle.name,
      };
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') {
        return { saved: false, cancelled: true };
      }
      throw err;
    }
  }

  // Tier 3: Legacy Web Browser Fallback (<a download>)
  const blob = new Blob([bytes.slice().buffer], { type: opts.mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return {
    saved: true,
    filePath: safeName,
  };
}

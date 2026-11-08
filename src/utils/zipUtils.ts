/**
 * Copyright 2026 Dotori Tools
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import JSZip from 'jszip';
import { ImageFileItem } from '../types';

/**
 * Packs all completed converted images into a single ZIP file and initiates download
 */
export async function downloadAllAsZip(
  items: ImageFileItem[],
  zipFileName = 'Dotori_Converted_Images.zip'
): Promise<boolean> {
  const completed = items.filter(
    (item) => item.status === 'completed' && item.convertedBlob && item.convertedFileName
  );

  if (completed.length === 0) return false;

  const zip = new JSZip();

  // Keep track of duplicate filenames inside zip
  const nameCounts: Record<string, number> = {};

  for (const item of completed) {
    if (!item.convertedBlob || !item.convertedFileName) continue;

    let targetName = item.convertedFileName;
    if (nameCounts[targetName]) {
      nameCounts[targetName]++;
      const dotIndex = targetName.lastIndexOf('.');
      const name = dotIndex !== -1 ? targetName.substring(0, dotIndex) : targetName;
      const ext = dotIndex !== -1 ? targetName.substring(dotIndex) : '';
      targetName = `${name}_(${nameCounts[targetName]})${ext}`;
    } else {
      nameCounts[targetName] = 1;
    }

    zip.file(targetName, item.convertedBlob);
  }

  const content = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const url = URL.createObjectURL(content);
  const a = document.createElement('a');
  a.href = url;
  a.download = zipFileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  return true;
}

/**
 * Downloads a single converted image
 */
export function downloadSingleImage(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}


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

const fs = require('fs');
const path = require('path');

// Embed PNG directly into ICO format (Supported by Windows Vista, 7, 8, 10, 11)
function pngToIco(pngPath, icoPath) {
  const pngBuffer = fs.readFileSync(pngPath);
  
  // Create ICO header (6 bytes)
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // Reserved
  header.writeUInt16LE(1, 2); // Type 1 = ICO
  header.writeUInt16LE(1, 4); // 1 Image

  // Directory entry (16 bytes)
  const entry = Buffer.alloc(16);
  entry.writeUInt8(0, 0); // 0 means 256px width
  entry.writeUInt8(0, 1); // 0 means 256px height
  entry.writeUInt8(0, 2); // Color palette
  entry.writeUInt8(0, 3); // Reserved
  entry.writeUInt16LE(1, 4); // Color planes
  entry.writeUInt16LE(32, 6); // Bits per pixel
  entry.writeUInt32LE(pngBuffer.length, 8); // Image size in bytes
  entry.writeUInt32LE(6 + 16, 12); // Offset to image data

  const icoBuffer = Buffer.concat([header, entry, pngBuffer]);
  fs.writeFileSync(icoPath, icoBuffer);
  console.log(`[Icon Generator] Successfully created ICO: ${icoPath} (${icoBuffer.length} bytes)`);
}

const inputPng = path.join(__dirname, '..', 'build', 'icon.png');
const outputIco = path.join(__dirname, '..', 'build', 'icon.ico');

if (fs.existsSync(inputPng)) {
  pngToIco(inputPng, outputIco);
} else {
  console.error(`[Icon Generator] Source PNG not found at ${inputPng}`);
}

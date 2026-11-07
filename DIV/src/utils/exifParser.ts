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

/**
 * Pure TypeScript Zero-Dependency EXIF Parser
 * Reads JPEG and TIFF APP1 EXIF data directly from ArrayBuffer / Blob
 * Completely safe, zero legal/licensing baggage, sub-millisecond parsing.
 */

import { ExifMetadata } from '../types/image';

export function parseExifFromArrayBuffer(buffer: ArrayBuffer): ExifMetadata | null {
  const view = new DataView(buffer);

  // Check for JPEG SOI (0xFFD8)
  if (view.byteLength < 4 || view.getUint16(0) !== 0xFFD8) {
    return null;
  }

  let offset = 2;
  const length = view.byteLength;

  while (offset < length) {
    if (view.getUint8(offset) !== 0xFF) {
      break;
    }

    const marker = view.getUint8(offset + 1);

    // APP1 marker (0xFFE1) contains EXIF
    if (marker === 0xE1) {
      const app1Length = view.getUint16(offset + 2);
      const exifHeader = offset + 4;

      // Check for "Exif\0\0" (0x457869660000)
      if (
        view.getUint32(exifHeader) === 0x45786966 &&
        view.getUint16(exifHeader + 4) === 0x0000
      ) {
        const tiffOffset = exifHeader + 6;
        return parseTiffHeader(view, tiffOffset);
      }
      offset += 2 + app1Length;
    } else if ((marker >= 0xE0 && marker <= 0xEF) || marker === 0xFE || marker === 0xDB || marker === 0xC4) {
      // Other standard markers: skip by segment length
      const segmentLength = view.getUint16(offset + 2);
      offset += 2 + segmentLength;
    } else if (marker === 0xDA) {
      // Start of Scan (SOS): image data begins, stop searching
      break;
    } else {
      offset += 2;
    }
  }

  return null;
}

function parseTiffHeader(view: DataView, tiffOffset: number): ExifMetadata {
  const result: ExifMetadata = {};

  // Check endianness: "II" (0x4949) = Little Endian, "MM" (0x4D4D) = Big Endian
  const byteOrder = view.getUint16(tiffOffset);
  const littleEndian = byteOrder === 0x4949;

  // Validate TIFF magic (42 / 0x002A)
  if (view.getUint16(tiffOffset + 2, littleEndian) !== 0x002A) {
    return result;
  }

  const ifd0Offset = tiffOffset + view.getUint32(tiffOffset + 4, littleEndian);
  let exifSubIFDOffset = 0;
  let gpsIFDOffset = 0;

  // Read IFD0 tags
  readIFDEntries(view, tiffOffset, ifd0Offset, littleEndian, (tag, val) => {
    switch (tag) {
      case 0x010F: // Make
        result.cameraMake = typeof val === 'string' ? val.trim() : String(val);
        break;
      case 0x0110: // Model
        result.cameraModel = typeof val === 'string' ? val.trim() : String(val);
        break;
      case 0x0131: // Software
        result.software = typeof val === 'string' ? val.trim() : String(val);
        break;
      case 0x0132: // DateTime
        result.dateTaken = typeof val === 'string' ? val.trim() : String(val);
        break;
      case 0x8769: // Exif SubIFD Pointer
        if (typeof val === 'number') exifSubIFDOffset = tiffOffset + val;
        break;
      case 0x8825: // GPS Info Pointer
        if (typeof val === 'number') gpsIFDOffset = tiffOffset + val;
        break;
    }
  });

  // Read Exif SubIFD if present
  if (exifSubIFDOffset > 0 && exifSubIFDOffset < view.byteLength) {
    readIFDEntries(view, tiffOffset, exifSubIFDOffset, littleEndian, (tag, val) => {
      switch (tag) {
        case 0x829A: { // ExposureTime (seconds)
          if (Array.isArray(val) && val.length === 2) {
            const num = val[0];
            const den = val[1];
            if (num === 1 || den > 1) {
              result.exposureTime = `${num}/${den}s`;
            } else {
              result.exposureTime = `${(num / den).toFixed(2)}s`;
            }
          }
          break;
        }
        case 0x829D: { // FNumber (Aperture)
          if (Array.isArray(val) && val.length === 2) {
            const f = (val[0] / val[1]).toFixed(1);
            result.fNumber = `f/${f}`;
          }
          break;
        }
        case 0x8827: // ISOSpeedRatings
          result.iso = Array.isArray(val) ? val[0] : Number(val);
          break;
        case 0x9003: // DateTimeOriginal
          if (typeof val === 'string' && val.trim()) {
            result.dateTaken = val.trim();
          }
          break;
        case 0x920A: { // FocalLength
          if (Array.isArray(val) && val.length === 2) {
            const fl = (val[0] / val[1]).toFixed(1);
            result.focalLength = `${parseFloat(fl)}mm`;
          }
          break;
        }
        case 0xA405: // FocalLengthIn35mmFilm
          if (val && typeof val === 'number') {
            result.focalLength = `${val}mm (35mm 환산)`;
          }
          break;
        case 0xA434: // LensModel
          if (typeof val === 'string') {
            result.lens = val.trim();
          }
          break;
        case 0xA001: // ColorSpace
          if (val === 1) result.colorSpace = 'sRGB';
          else if (val === 2 || val === 65535) result.colorSpace = 'Adobe RGB / Uncalibrated';
          else result.colorSpace = `ColorSpace(${val})`;
          break;
      }
    });
  }

  // Read GPS IFD if present
  if (gpsIFDOffset > 0 && gpsIFDOffset < view.byteLength) {
    const gpsData: { lat: number[] | null; lon: number[] | null; latRef: string; lonRef: string } = {
      lat: null,
      latRef: 'N',
      lon: null,
      lonRef: 'E',
    };

    readIFDEntries(view, tiffOffset, gpsIFDOffset, littleEndian, (tag, val) => {
      if (tag === 0x0001 && typeof val === 'string') gpsData.latRef = val;
      if (tag === 0x0002 && Array.isArray(val)) gpsData.lat = val;
      if (tag === 0x0003 && typeof val === 'string') gpsData.lonRef = val;
      if (tag === 0x0004 && Array.isArray(val)) gpsData.lon = val;
    });

    if (gpsData.lat && gpsData.lon && gpsData.lat.length >= 3 && gpsData.lon.length >= 3) {
      const lat = gpsData.lat;
      const lon = gpsData.lon;
      const latDec = (lat[0] + lat[1] / 60 + lat[2] / 3600) * (gpsData.latRef === 'S' ? -1 : 1);
      const lonDec = (lon[0] + lon[1] / 60 + lon[2] / 3600) * (gpsData.lonRef === 'W' ? -1 : 1);
      result.gps = {
        latitude: parseFloat(latDec.toFixed(6)),
        longitude: parseFloat(lonDec.toFixed(6)),
      };
    }
  }

  return result;
}

function readIFDEntries(
  view: DataView,
  tiffOffset: number,
  ifdOffset: number,
  littleEndian: boolean,
  callback: (tag: number, value: any) => void
) {
  if (ifdOffset + 2 > view.byteLength) return;

  const entryCount = view.getUint16(ifdOffset, littleEndian);
  let currentEntry = ifdOffset + 2;

  for (let i = 0; i < entryCount; i++) {
    if (currentEntry + 12 > view.byteLength) break;

    const tag = view.getUint16(currentEntry, littleEndian);
    const type = view.getUint16(currentEntry + 2, littleEndian);
    const count = view.getUint32(currentEntry + 4, littleEndian);

    let value: any = null;

    // Type 1: BYTE, 2: ASCII, 3: SHORT (16-bit), 4: LONG (32-bit), 5: RATIONAL, 7: UNDEFINED, 9: SLONG, 10: SRATIONAL
    if (type === 2) {
      // ASCII String
      let stringOffset = currentEntry + 8;
      if (count > 4) {
        stringOffset = tiffOffset + view.getUint32(currentEntry + 8, littleEndian);
      }
      if (stringOffset + count <= view.byteLength) {
        let str = '';
        for (let j = 0; j < count - 1; j++) {
          const charCode = view.getUint8(stringOffset + j);
          if (charCode === 0) break;
          str += String.fromCharCode(charCode);
        }
        value = str;
      }
    } else if (type === 3) {
      // SHORT
      value = view.getUint16(currentEntry + 8, littleEndian);
    } else if (type === 4) {
      // LONG
      value = view.getUint32(currentEntry + 8, littleEndian);
    } else if (type === 5 || type === 10) {
      // RATIONAL / SRATIONAL (numerator / denominator)
      const rationalOffset = tiffOffset + view.getUint32(currentEntry + 8, littleEndian);
      if (rationalOffset + 8 <= view.byteLength) {
        if (count === 1) {
          const num = type === 10 ? view.getInt32(rationalOffset, littleEndian) : view.getUint32(rationalOffset, littleEndian);
          const den = type === 10 ? view.getInt32(rationalOffset + 4, littleEndian) : view.getUint32(rationalOffset + 4, littleEndian);
          value = [num, den];
        } else {
          // Multiple rationals (e.g. GPS coordinates [deg, min, sec])
          const arr: number[] = [];
          for (let j = 0; j < count; j++) {
            const ro = rationalOffset + j * 8;
            if (ro + 8 <= view.byteLength) {
              const num = view.getUint32(ro, littleEndian);
              const den = view.getUint32(ro + 4, littleEndian);
              arr.push(den > 0 ? num / den : 0);
            }
          }
          value = arr;
        }
      }
    }

    if (value !== null) {
      callback(tag, value);
    }

    currentEntry += 12;
  }
}

/**
 * Extracts EXIF data from a File or Blob directly
 */
export async function extractExifFromFile(file: File | Blob): Promise<ExifMetadata | null> {
  try {
    // Read first 128KB which is plenty to cover the APP1 EXIF segment
    const slice = file.slice(0, 131072);
    const buffer = await slice.arrayBuffer();
    return parseExifFromArrayBuffer(buffer);
  } catch (err) {
    console.warn('Failed to extract EXIF from file', err);
    return null;
  }
}

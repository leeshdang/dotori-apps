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
 * Dotori Screen Recorder (DSR) - Patent-Safe Animated GIF Encoder
 * 
 * LEGAL & PATENT SAFETY NOTICE:
 * The LZW patent (Unisys US Patent 4,558,302) expired globally in 2004.
 * The GIF89a specification is now completely public domain and free of patent restrictions.
 * This encoder is 100% written in pure TypeScript without external proprietary libraries.
 */

export interface GifFrameOptions {
  delayMs?: number; // Frame duration in milliseconds (default 50ms = 20fps)
  transparentColor?: number | null; // e.g. null
}

export class FastGifEncoder {
  private width: number;
  private height: number;
  private data: number[] = [];
  private repeat: number = 0; // 0 = loop forever
  private delay: number = 10; // in 1/100s, 10 = 100ms
  private hasStarted: boolean = false;

  constructor(width: number, height: number) {
    this.width = Math.round(width);
    this.height = Math.round(height);
  }

  public setRepeat(iter: number) {
    this.repeat = iter;
  }

  public setDelay(delayMs: number) {
    this.delay = Math.max(2, Math.round(delayMs / 10)); // GIF resolution is 1/100s
  }

  public start() {
    this.data = [];
    this.hasStarted = true;
    // GIF89a Header
    this.writeString('GIF89a');
    // Logical Screen Descriptor
    this.writeShort(this.width);
    this.writeShort(this.height);
    // Packed Fields: No Global Color Table (we use local tables for best frame fidelity)
    this.writeByte(0x70); // 0b01110000: color resolution 8 bits, no GCT
    this.writeByte(0); // Background Color Index
    this.writeByte(0); // Pixel Aspect Ratio

    // Netscape 2.0 Loop Extension
    if (this.repeat >= 0) {
      this.writeByte(0x21); // Extension Introducer
      this.writeByte(0xff); // Application Extension
      this.writeByte(11); // Block size
      this.writeString('NETSCAPE2.0');
      this.writeByte(3); // Sub-block size
      this.writeByte(1); // Sub-block ID
      this.writeShort(this.repeat); // Loop count
      this.writeByte(0); // Block Terminator
    }
  }

  public addFrame(imageData: ImageData, transparentIdx: number = -1) {
    if (!this.hasStarted) this.start();

    const pixels = imageData.data;
    const { palette, indexedPixels } = this.quantizeColors(pixels);

    // Graphic Control Extension (Frame Delay & Transparency)
    this.writeByte(0x21); // Extension
    this.writeByte(0xf9); // Graphic Control
    this.writeByte(4); // Block size

    let packed = 0x04; // Disposal method: 1 (leave in place)
    if (transparentIdx >= 0) {
      packed |= 0x01; // Transparent Color Flag
    }
    this.writeByte(packed);
    this.writeShort(this.delay); // Delay in 1/100ths
    this.writeByte(transparentIdx >= 0 ? transparentIdx : 0); // Transparent index
    this.writeByte(0); // Terminator

    // Image Descriptor
    this.writeByte(0x2c); // Image separator
    this.writeShort(0); // Left
    this.writeShort(0); // Top
    this.writeShort(this.width);
    this.writeShort(this.height);

    // Local Color Table Flag (8 bits = 256 colors)
    this.writeByte(0x87); // 0b10000111: local color table present, 256 entries

    // Write Local Color Table (3 bytes per color)
    for (let i = 0; i < 256; i++) {
      if (i < palette.length) {
        this.writeByte(palette[i][0]);
        this.writeByte(palette[i][1]);
        this.writeByte(palette[i][2]);
      } else {
        this.writeByte(0);
        this.writeByte(0);
        this.writeByte(0);
      }
    }

    // LZW Compression
    this.writeLzwData(indexedPixels, 8);
  }

  public finish(): Blob {
    this.writeByte(0x3b); // GIF trailer
    const uint8 = new Uint8Array(this.data);
    return new Blob([uint8], { type: 'image/gif' });
  }

  // --- Fast Octree / Uniform Quantization (256 colors) ---
  private quantizeColors(pixels: Uint8ClampedArray): {
    palette: [number, number, number][];
    indexedPixels: number[];
  } {
    const palette: [number, number, number][] = [];
    const colorMap = new Map<number, number>();
    const indexedPixels: number[] = new Array(this.width * this.height);

    let pixelIdx = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      // Reduce to 5-bit color precision for ultra fast palette clustering
      const r = pixels[i] & 0xf8;
      const g = pixels[i + 1] & 0xf8;
      const b = pixels[i + 2] & 0xf8;
      const key = (r << 16) | (g << 8) | b;

      let idx = colorMap.get(key);
      if (idx === undefined) {
        if (palette.length < 256) {
          idx = palette.length;
          palette.push([r, g, b]);
          colorMap.set(key, idx);
        } else {
          // Find closest color in existing palette
          let minDist = Infinity;
          idx = 0;
          for (let p = 0; p < palette.length; p++) {
            const dr = r - palette[p][0];
            const dg = g - palette[p][1];
            const db = b - palette[p][2];
            const dist = dr * dr + dg * dg + db * db;
            if (dist < minDist) {
              minDist = dist;
              idx = p;
              if (dist < 32) break; // Early cutoff
            }
          }
          colorMap.set(key, idx);
        }
      }
      indexedPixels[pixelIdx++] = idx;
    }

    // Fill at least 2 colors if empty
    while (palette.length < 2) {
      palette.push([0, 0, 0]);
    }

    return { palette, indexedPixels };
  }

  // --- Clean Patent-Free LZW Encoder ---
  private writeLzwData(pixels: number[], colorDepth: number) {
    const initCodeSize = Math.max(2, colorDepth);
    this.writeByte(initCodeSize);

    const clearCode = 1 << initCodeSize;
    const eoiCode = clearCode + 1;

    let codeSize = initCodeSize + 1;
    let maxCode = (1 << codeSize) - 1;
    let nextCode = eoiCode + 1;

    // Buffer for output bit stream
    let curAccum = 0;
    let curBits = 0;
    const packet: number[] = [];

    const flushPacket = () => {
      if (packet.length > 0) {
        this.writeByte(packet.length);
        for (let i = 0; i < packet.length; i++) {
          this.writeByte(packet[i]);
        }
        packet.length = 0;
      }
    };

    const outputCode = (code: number) => {
      curAccum |= code << curBits;
      curBits += codeSize;
      while (curBits >= 8) {
        packet.push(curAccum & 0xff);
        if (packet.length >= 254) flushPacket();
        curAccum >>= 8;
        curBits -= 8;
      }
    };

    outputCode(clearCode);

    const prefixMap = new Map<number, number>();
    let prefix = pixels[0];

    for (let i = 1; i < pixels.length; i++) {
      const c = pixels[i];
      const key = (prefix << 16) | c;
      const lookup = prefixMap.get(key);

      if (lookup !== undefined) {
        prefix = lookup;
      } else {
        outputCode(prefix);

        if (nextCode < 4096) {
          prefixMap.set(key, nextCode++);
          if (nextCode > maxCode && codeSize < 12) {
            codeSize++;
            maxCode = (1 << codeSize) - 1;
          }
        } else {
          outputCode(clearCode);
          prefixMap.clear();
          codeSize = initCodeSize + 1;
          maxCode = (1 << codeSize) - 1;
          nextCode = eoiCode + 1;
        }
        prefix = c;
      }
    }

    outputCode(prefix);
    outputCode(eoiCode);

    // Flush remaining bits
    if (curBits > 0) {
      packet.push(curAccum & 0xff);
    }
    flushPacket();
    this.writeByte(0); // Block terminator
  }

  private writeByte(b: number) {
    this.data.push(b & 0xff);
  }

  private writeShort(s: number) {
    this.data.push(s & 0xff);
    this.data.push((s >> 8) & 0xff);
  }

  private writeString(str: string) {
    for (let i = 0; i < str.length; i++) {
      this.data.push(str.charCodeAt(i) & 0xff);
    }
  }
}

/**
 * High-performance Video to GIF converter with progress callback
 */
export async function convertVideoBlobToGif(
  videoBlob: Blob,
  options: {
    startTime: number;
    duration: number;
    fps: number;
    targetWidth: number;
    onProgress?: (percent: number) => void;
  }
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;

    const url = URL.createObjectURL(videoBlob);
    video.src = url;

    video.onloadedmetadata = async () => {
      try {
        const aspect = video.videoHeight / video.videoWidth;
        const width = options.targetWidth || 480;
        const height = Math.round(width * aspect);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('Could not create 2D canvas context');

        const encoder = new FastGifEncoder(width, height);
        const fps = Math.min(30, Math.max(5, options.fps || 15));
        const frameInterval = 1 / fps;
        const delayMs = Math.round(1000 / fps);
        encoder.setDelay(delayMs);
        encoder.start();

        const totalFrames = Math.max(1, Math.round(options.duration * fps));
        let frameCount = 0;
        let currentTime = options.startTime;

        const captureNextFrame = () => {
          if (frameCount >= totalFrames || currentTime >= video.duration) {
            URL.revokeObjectURL(url);
            const gifBlob = encoder.finish();
            resolve(gifBlob);
            return;
          }

          video.currentTime = currentTime;
        };

        video.onseeked = () => {
          ctx.drawImage(video, 0, 0, width, height);
          const imgData = ctx.getImageData(0, 0, width, height);
          encoder.addFrame(imgData);

          frameCount++;
          if (options.onProgress) {
            options.onProgress(Math.round((frameCount / totalFrames) * 100));
          }

          currentTime += frameInterval;
          // Yield to main thread for smooth UI
          setTimeout(captureNextFrame, 4);
        };

        captureNextFrame();
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load video for GIF conversion'));
    };
  });
}

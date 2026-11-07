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
 * Procedural high-resolution image generator for instant sample gallery
 * Generates crisp 1920x1080 / 1440x1080 canvas art with zero network requests
 */

import { ImageItem } from '../types/image';

function createProceduralCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

// 1. Alpine Mountain Lake at Sunrise (Landscape 16:9)
export function generateAlpineSunrise(): ImageItem {
  const width = 1920;
  const height = 1080;
  const [canvas, ctx] = createProceduralCanvas(width, height);

  // Sky Gradient (Dawn golden hour)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.65);
  skyGrad.addColorStop(0, '#101c38'); // Deep indigo
  skyGrad.addColorStop(0.3, '#2a3b68'); // Midnight blue
  skyGrad.addColorStop(0.6, '#935467'); // Rose dust
  skyGrad.addColorStop(0.85, '#e07a5f'); // Warm amber
  skyGrad.addColorStop(1, '#f4a261'); // Golden horizon
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Distant Mountain Ranges (Back)
  ctx.fillStyle = '#1c2138';
  ctx.beginPath();
  ctx.moveTo(0, height * 0.55);
  for (let x = 0; x <= width; x += 40) {
    const y = height * 0.45 + Math.sin(x * 0.005) * 80 + Math.sin(x * 0.015) * 40;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // Majestic Snowy Mountain Peaks (Middle)
  ctx.fillStyle = '#232b47';
  ctx.beginPath();
  ctx.moveTo(0, height * 0.62);
  const peaks = [
    [0, height * 0.55],
    [width * 0.15, height * 0.32],
    [width * 0.28, height * 0.48],
    [width * 0.45, height * 0.24], // Highest peak
    [width * 0.62, height * 0.44],
    [width * 0.78, height * 0.28],
    [width * 0.9, height * 0.42],
    [width, height * 0.58],
  ];
  ctx.moveTo(0, height);
  for (const [px, py] of peaks) {
    ctx.lineTo(px, py);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // Snow on peaks
  ctx.fillStyle = 'rgba(240, 248, 255, 0.85)';
  for (let i = 1; i < peaks.length - 1; i++) {
    const [px, py] = peaks[i];
    if (py < height * 0.4) {
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - 50, py + 90);
      ctx.lineTo(px + 40, py + 100);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Glacial Lake Water (Lower 40%)
  const lakeGrad = ctx.createLinearGradient(0, height * 0.58, 0, height);
  lakeGrad.addColorStop(0, '#1a3a4b');
  lakeGrad.addColorStop(0.3, '#1d5366');
  lakeGrad.addColorStop(0.7, '#1b6475');
  lakeGrad.addColorStop(1, '#0c2e39');
  ctx.fillStyle = lakeGrad;
  ctx.fillRect(0, height * 0.58, width, height * 0.42);

  // Water reflections (soft blurred horizontal strokes)
  ctx.fillStyle = 'rgba(244, 162, 97, 0.25)';
  for (let i = 0; i < 40; i++) {
    const ry = height * 0.6 + i * 11;
    const rx = width * 0.4 + (Math.sin(i * 1.5) * 200);
    const rw = 200 + Math.cos(i) * 150;
    ctx.fillRect(rx - rw / 2, ry, rw, 2.5);
  }

  // Pine forest silhouette foreground
  ctx.fillStyle = '#08141b';
  for (let x = 0; x <= width; x += 18) {
    const treeH = 90 + Math.sin(x * 0.08) * 40 + Math.random() * 30;
    const treeY = height * 0.88;
    ctx.beginPath();
    ctx.moveTo(x, treeY - treeH);
    ctx.lineTo(x - 14, treeY);
    ctx.lineTo(x + 14, treeY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(0, height * 0.88, width, height * 0.12);

  const src = canvas.toDataURL('image/jpeg', 0.92);
  return {
    id: 'sample_alpine_sunrise',
    name: 'Alpine_Glacier_Sunrise.jpg',
    src,
    originalSrc: src,
    width,
    height,
    sizeBytes: Math.round(src.length * 0.75),
    format: 'JPEG',
    lastModified: Date.now() - 86400000 * 3,
    category: '풍경/자연',
    exif: {
      cameraMake: 'Sony',
      cameraModel: 'ILCE-7RM5 (A7R V)',
      lens: 'FE 24-70mm F2.8 GM II',
      exposureTime: '1/125s',
      fNumber: 'f/8.0',
      iso: 100,
      focalLength: '35mm',
      dateTaken: '2026-09-18 06:14:22',
      colorSpace: 'sRGB',
      software: 'WinView Pro .NET 9.0 RAW Engine',
    },
  };
}

// 2. Cyberpunk Neo Seoul (City Night 16:9)
export function generateCyberpunkCity(): ImageItem {
  const width = 1920;
  const height = 1080;
  const [canvas, ctx] = createProceduralCanvas(width, height);

  // Dark rainy night sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  skyGrad.addColorStop(0, '#05070d');
  skyGrad.addColorStop(0.6, '#0c1024');
  skyGrad.addColorStop(1, '#080811');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Futuristic Skyscrapers
  const buildings = [
    { x: 100, w: 160, h: 700, color: '#090e1f' },
    { x: 280, w: 220, h: 850, color: '#0d1329' },
    { x: 520, w: 180, h: 620, color: '#0b1022' },
    { x: 720, w: 280, h: 920, color: '#0f162e' },
    { x: 1020, w: 200, h: 740, color: '#0a0f24' },
    { x: 1240, w: 250, h: 880, color: '#0e142c' },
    { x: 1510, w: 190, h: 670, color: '#090e21' },
    { x: 1720, w: 180, h: 810, color: '#0d1228' },
  ];

  for (const b of buildings) {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, height - b.h, b.w, b.h);

    // Illuminated window grids
    for (let wy = height - b.h + 40; wy < height - 150; wy += 28) {
      for (let wx = b.x + 20; wx < b.x + b.w - 20; wx += 24) {
        if (Math.random() > 0.45) {
          const rand = Math.random();
          ctx.fillStyle = rand > 0.6 ? '#00f2fe' : rand > 0.3 ? '#ff007f' : '#ffe600';
          ctx.globalAlpha = 0.6 + Math.random() * 0.4;
          ctx.fillRect(wx, wy, 8, 12);
        }
      }
    }
  }
  ctx.globalAlpha = 1.0;

  // Giant Neon Holograms
  ctx.fillStyle = 'rgba(0, 242, 254, 0.15)';
  ctx.beginPath();
  ctx.arc(860, 360, 180, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#00f2fe';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Hologram Text
  ctx.font = 'bold 36px "JetBrains Mono", sans-serif';
  ctx.fillStyle = '#00f2fe';
  ctx.textAlign = 'center';
  ctx.fillText('NEO SEOUL 2099', 860, 370);

  // Wet reflective street asphalt
  const roadGrad = ctx.createLinearGradient(0, height * 0.78, 0, height);
  roadGrad.addColorStop(0, '#0a0d17');
  roadGrad.addColorStop(0.3, '#10162b');
  roadGrad.addColorStop(1, '#070912');
  ctx.fillStyle = roadGrad;
  ctx.fillRect(0, height * 0.78, width, height * 0.22);

  // Neon light reflections on wet pavement
  const neonReflections = [
    { x: 400, color: '#ff007f', w: 140 },
    { x: 860, color: '#00f2fe', w: 260 },
    { x: 1350, color: '#ffe600', w: 120 },
  ];

  for (const nr of neonReflections) {
    const nGrad = ctx.createLinearGradient(nr.x, height * 0.78, nr.x, height);
    nGrad.addColorStop(0, nr.color);
    nGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = nGrad;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(nr.x - nr.w / 2, height * 0.78, nr.w, height * 0.22);
  }
  ctx.globalAlpha = 1.0;

  const src = canvas.toDataURL('image/jpeg', 0.92);
  return {
    id: 'sample_cyberpunk_city',
    name: 'Cyberpunk_Neo_Seoul_Night.jpg',
    src,
    originalSrc: src,
    width,
    height,
    sizeBytes: Math.round(src.length * 0.75),
    format: 'JPEG',
    lastModified: Date.now() - 86400000 * 2,
    category: '디지털 아트',
    exif: {
      cameraMake: 'Hasselblad',
      cameraModel: 'X2D 100C',
      lens: 'XCD 38mm F2.5 V',
      exposureTime: '1/30s',
      fNumber: 'f/2.8',
      iso: 800,
      focalLength: '38mm',
      dateTaken: '2026-10-02 23:45:10',
      colorSpace: 'Display P3',
      software: 'WinView WPF Studio Pro',
    },
  };
}

// 3. Minimalist Architectural Pavilion (Architecture 16:9)
export function generateArchitecture(): ImageItem {
  const width = 1920;
  const height = 1080;
  const [canvas, ctx] = createProceduralCanvas(width, height);

  // Serene Twilight Sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.7);
  skyGrad.addColorStop(0, '#536976');
  skyGrad.addColorStop(0.5, '#7b8f9c');
  skyGrad.addColorStop(1, '#bbd2c5');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Modern Architectural Concrete Curves & Cantilevers
  ctx.fillStyle = '#e8ecef';
  ctx.beginPath();
  ctx.moveTo(width * 0.15, height * 0.8);
  ctx.bezierCurveTo(width * 0.25, height * 0.35, width * 0.55, height * 0.2, width * 0.85, height * 0.38);
  ctx.lineTo(width * 0.85, height * 0.48);
  ctx.bezierCurveTo(width * 0.55, height * 0.32, width * 0.3, height * 0.48, width * 0.2, height * 0.8);
  ctx.closePath();
  ctx.fill();

  // Shadow under cantilever
  ctx.fillStyle = '#2b343b';
  ctx.beginPath();
  ctx.moveTo(width * 0.2, height * 0.8);
  ctx.bezierCurveTo(width * 0.3, height * 0.48, width * 0.55, height * 0.32, width * 0.85, height * 0.48);
  ctx.lineTo(width * 0.85, height * 0.56);
  ctx.bezierCurveTo(width * 0.55, height * 0.42, width * 0.3, height * 0.58, width * 0.24, height * 0.8);
  ctx.closePath();
  ctx.fill();

  // Warm interior light through architectural glass
  ctx.fillStyle = '#ffcf79';
  ctx.globalAlpha = 0.75;
  ctx.beginPath();
  ctx.moveTo(width * 0.35, height * 0.72);
  ctx.lineTo(width * 0.75, height * 0.58);
  ctx.lineTo(width * 0.75, height * 0.76);
  ctx.lineTo(width * 0.35, height * 0.78);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1.0;

  // Reflecting Pool Floor
  const poolGrad = ctx.createLinearGradient(0, height * 0.75, 0, height);
  poolGrad.addColorStop(0, '#1c262b');
  poolGrad.addColorStop(1, '#0e1518');
  ctx.fillStyle = poolGrad;
  ctx.fillRect(0, height * 0.75, width, height * 0.25);

  // Pool Water Ripple Highlights
  ctx.strokeStyle = 'rgba(255, 207, 121, 0.4)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 25; i++) {
    const y = height * 0.78 + i * 8;
    const x = width * 0.45 + (Math.sin(i * 1.8) * 120);
    ctx.beginPath();
    ctx.moveTo(x - 90, y);
    ctx.lineTo(x + 90, y);
    ctx.stroke();
  }

  const src = canvas.toDataURL('image/jpeg', 0.92);
  return {
    id: 'sample_architecture',
    name: 'Nordic_Museum_Pavilion.jpg',
    src,
    originalSrc: src,
    width,
    height,
    sizeBytes: Math.round(src.length * 0.75),
    format: 'JPEG',
    lastModified: Date.now() - 86400000 * 5,
    category: '건축/디자인',
    exif: {
      cameraMake: 'Canon',
      cameraModel: 'EOS R5',
      lens: 'RF 15-35mm F2.8 L IS USM',
      exposureTime: '1/60s',
      fNumber: 'f/5.6',
      iso: 200,
      focalLength: '24mm',
      dateTaken: '2026-08-14 19:22:45',
      colorSpace: 'sRGB',
      software: 'WinView Windows 11 Suite',
    },
  };
}

// 4. Emerald Chameleon Macro (Wildlife Macro 4:3)
export function generateWildlifeMacro(): ImageItem {
  const width = 1600;
  const height = 1200;
  const [canvas, ctx] = createProceduralCanvas(width, height);

  // Soft lush rainforest bokeh background
  const bgGrad = ctx.createRadialGradient(width * 0.5, height * 0.5, 100, width * 0.5, height * 0.5, 900);
  bgGrad.addColorStop(0, '#2d5a37');
  bgGrad.addColorStop(0.5, '#193822');
  bgGrad.addColorStop(1, '#0b1c10');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Bokeh orbs
  const bokehColors = ['rgba(74, 189, 106, 0.25)', 'rgba(255, 215, 0, 0.18)', 'rgba(0, 210, 211, 0.2)'];
  for (let i = 0; i < 35; i++) {
    const bx = Math.random() * width;
    const by = Math.random() * height;
    const br = 40 + Math.random() * 90;
    ctx.fillStyle = bokehColors[i % bokehColors.length];
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // Branch
  ctx.strokeStyle = '#4a3525';
  ctx.lineWidth = 60;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(100, height * 0.7);
  ctx.bezierCurveTo(width * 0.4, height * 0.65, width * 0.7, height * 0.72, width - 100, height * 0.62);
  ctx.stroke();

  // Chameleon Head & Body Profile
  const chamGrad = ctx.createLinearGradient(width * 0.35, height * 0.4, width * 0.65, height * 0.6);
  chamGrad.addColorStop(0, '#00d2d3'); // Turquoise
  chamGrad.addColorStop(0.5, '#10ac84'); // Emerald
  chamGrad.addColorStop(1, '#ff9f43'); // Amber orange
  ctx.fillStyle = chamGrad;

  // Body arch
  ctx.beginPath();
  ctx.ellipse(width * 0.5, height * 0.52, 280, 160, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.beginPath();
  ctx.ellipse(width * 0.68, height * 0.46, 120, 110, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Eye turret
  ctx.fillStyle = '#ff9f43';
  ctx.beginPath();
  ctx.arc(width * 0.72, height * 0.44, 45, 0, Math.PI * 2);
  ctx.fill();

  // Pupil
  ctx.fillStyle = '#1e272e';
  ctx.beginPath();
  ctx.arc(width * 0.72, height * 0.44, 12, 0, Math.PI * 2);
  ctx.fill();

  // Eye specular catchlight
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(width * 0.71, height * 0.42, 5, 0, Math.PI * 2);
  ctx.fill();

  // Intricate scale dots
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  for (let i = 0; i < 300; i++) {
    const sx = width * 0.4 + Math.random() * 320;
    const sy = height * 0.42 + Math.random() * 180;
    ctx.beginPath();
    ctx.arc(sx, sy, 2 + Math.random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  const src = canvas.toDataURL('image/jpeg', 0.92);
  return {
    id: 'sample_wildlife_macro',
    name: 'Panther_Chameleon_Macro.jpg',
    src,
    originalSrc: src,
    width,
    height,
    sizeBytes: Math.round(src.length * 0.75),
    format: 'JPEG',
    lastModified: Date.now() - 86400000 * 1,
    category: '동물/자연',
    exif: {
      cameraMake: 'Nikon',
      cameraModel: 'Z 9',
      lens: 'NIKKOR Z MC 105mm f/2.8 VR S',
      exposureTime: '1/250s',
      fNumber: 'f/4.0',
      iso: 400,
      focalLength: '105mm',
      dateTaken: '2026-09-29 11:08:19',
      colorSpace: 'Adobe RGB (1998)',
      software: 'WinView Image Studio',
    },
  };
}

// 5. Deep Space Nebula (Astrophotography 16:9)
export function generateSpaceNebula(): ImageItem {
  const width = 1920;
  const height = 1080;
  const [canvas, ctx] = createProceduralCanvas(width, height);

  // Black space
  ctx.fillStyle = '#030308';
  ctx.fillRect(0, 0, width, height);

  // Nebula clouds
  const nebulae = [
    { x: width * 0.45, y: height * 0.48, r: 420, color: 'rgba(155, 89, 182, 0.35)' },
    { x: width * 0.55, y: height * 0.52, r: 350, color: 'rgba(52, 152, 219, 0.4)' },
    { x: width * 0.48, y: height * 0.42, r: 260, color: 'rgba(231, 76, 60, 0.32)' },
    { x: width * 0.52, y: height * 0.5, r: 160, color: 'rgba(241, 196, 15, 0.4)' },
  ];

  for (const n of nebulae) {
    const radGrad = ctx.createRadialGradient(n.x, n.y, 10, n.x, n.y, n.r);
    radGrad.addColorStop(0, n.color);
    radGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = radGrad;
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Starfield
  for (let i = 0; i < 600; i++) {
    const sx = Math.random() * width;
    const sy = Math.random() * height;
    const sr = Math.random() * 1.8;
    const sa = 0.3 + Math.random() * 0.7;
    ctx.fillStyle = `rgba(255, 255, 255, ${sa})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bright anchor stars with diffraction spikes
  const brightStars = [
    { x: width * 0.42, y: height * 0.38 },
    { x: width * 0.58, y: height * 0.55 },
    { x: width * 0.72, y: height * 0.28 },
  ];

  for (const bs of brightStars) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bs.x - 25, bs.y);
    ctx.lineTo(bs.x + 25, bs.y);
    ctx.moveTo(bs.x, bs.y - 25);
    ctx.lineTo(bs.x, bs.y + 25);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(bs.x, bs.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  const src = canvas.toDataURL('image/png');
  return {
    id: 'sample_space_nebula',
    name: 'Carina_Cosmic_Nebula.png',
    src,
    originalSrc: src,
    width,
    height,
    sizeBytes: Math.round(src.length * 0.75),
    format: 'PNG',
    lastModified: Date.now() - 86400000 * 10,
    category: '우주/천체',
    exif: {
      cameraMake: 'James Webb Space Telescope',
      cameraModel: 'NIRCam / MIRI Composite',
      exposureTime: '48.5h Total Integration',
      fNumber: 'f/20.2',
      iso: 64,
      focalLength: '131.4m',
      dateTaken: '2026-07-12 00:00:00',
      colorSpace: 'Wide Gamut RGB',
      software: 'WinView High-Bit Astrophotography',
    },
  };
}

// 6. Vector Geometric Logo (Transparent PNG)
export function generateTransparentLogo(): ImageItem {
  const width = 1200;
  const height = 1200;
  const [canvas, ctx] = createProceduralCanvas(width, height);

  // Transparent background (test checkerboard feature!)
  ctx.clearRect(0, 0, width, height);

  // Modern 3D Isometric Crystal Cube in Vibrant Gradient
  const cx = width / 2;
  const cy = height / 2;
  const size = 320;

  // Top Face
  const topGrad = ctx.createLinearGradient(cx - size, cy - size, cx + size, cy);
  topGrad.addColorStop(0, '#00d2ff');
  topGrad.addColorStop(1, '#3a7bd5');
  ctx.fillStyle = topGrad;
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.lineTo(cx + size * 0.866, cy - size * 0.5);
  ctx.lineTo(cx, cy);
  ctx.lineTo(cx - size * 0.866, cy - size * 0.5);
  ctx.closePath();
  ctx.fill();

  // Left Face
  const leftGrad = ctx.createLinearGradient(cx - size, cy, cx, cy + size);
  leftGrad.addColorStop(0, '#134e5e');
  leftGrad.addColorStop(1, '#71b280');
  ctx.fillStyle = leftGrad;
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.866, cy - size * 0.5);
  ctx.lineTo(cx, cy);
  ctx.lineTo(cx, cy + size);
  ctx.lineTo(cx - size * 0.866, cy + size * 0.5);
  ctx.closePath();
  ctx.fill();

  // Right Face
  const rightGrad = ctx.createLinearGradient(cx, cy, cx + size, cy + size);
  rightGrad.addColorStop(0, '#654ea3');
  rightGrad.addColorStop(1, '#eaafc8');
  ctx.fillStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + size * 0.866, cy - size * 0.5);
  ctx.lineTo(cx + size * 0.866, cy + size * 0.5);
  ctx.lineTo(cx, cy + size);
  ctx.closePath();
  ctx.fill();

  const src = canvas.toDataURL('image/png');
  return {
    id: 'sample_transparent_logo',
    name: 'Fluent_Crystal_Icon.png',
    src,
    originalSrc: src,
    width,
    height,
    sizeBytes: Math.round(src.length * 0.75),
    format: 'PNG',
    lastModified: Date.now() - 86400000 * 4,
    category: '그래픽/투명PNG',
    exif: {
      software: 'Vector Engine (Alpha Transparency)',
      colorSpace: 'sRGB with Alpha',
      dateTaken: '2026-10-01 14:30:00',
    },
  };
}

export function getDefaultSampleGallery(): ImageItem[] {
  return [
    generateAlpineSunrise(),
    generateCyberpunkCity(),
    generateArchitecture(),
    generateWildlifeMacro(),
    generateSpaceNebula(),
    generateTransparentLogo(),
  ];
}

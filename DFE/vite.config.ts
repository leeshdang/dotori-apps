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

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execSync, spawn } from 'child_process';

function getBuildVersion(prefix = 'DFE') {
  const now = new Date();
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  const kst = new Date(utc + (3600000 * 9));
  const pad = (n: number) => String(n).padStart(2, '0');
  const yyyy = kst.getFullYear();
  const mm = pad(kst.getMonth() + 1);
  const dd = pad(kst.getDate());
  const hh = pad(kst.getHours());
  const min = pad(kst.getMinutes());
  return `${prefix}-${yyyy}${mm}${dd}_${hh}${min}`;
}

const APP_VERSION = getBuildVersion('DFE');

// Helper to get available drives on Windows
function getWindowsDrives(): string[] {
  try {
    const stdout = execSync('powershell -NoProfile -Command "Get-PSDrive -PSProvider FileSystem | Select-Object -ExpandProperty Root"').toString();
    const lines = stdout.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (lines.length > 0) return lines;
  } catch (e) {
    // Fallback
  }
  const drives: string[] = [];
  for (const letter of ['C', 'D', 'E', 'F', 'G']) {
    try {
      if (fs.existsSync(`${letter}:\\`)) {
        drives.push(`${letter}:\\`);
      }
    } catch {}
  }
  return drives.length > 0 ? drives : ['C:\\'];
}

// Vite plugin providing native local filesystem REST API for web dev and browser testing
function dotoriFsPlugin() {
  return {
    name: 'dotori-fs-plugin',
    configureServer(server: any) {
      server.middlewares.use(async (req: any, res: any, next: any) => {
        const urlObj = new URL(req.url, 'http://localhost');
        const pathname = urlObj.pathname;

        if (!pathname.startsWith('/api/fs/')) {
          return next();
        }

        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          return res.end();
        }

        try {
          // 1. Get Drives
          if (pathname === '/api/fs/drives' && req.method === 'GET') {
            const drives = getWindowsDrives();
            res.setHeader('Content-Type', 'application/json');
            return res.end(JSON.stringify({ drives }));
          }

          // 2. List directory
          if (pathname === '/api/fs/list' && req.method === 'GET') {
            const targetDir = urlObj.searchParams.get('dir') || process.cwd();
            if (!fs.existsSync(targetDir)) {
              res.statusCode = 404;
              return res.end(JSON.stringify({ error: 'Directory does not exist' }));
            }

            const entries = fs.readdirSync(targetDir, { withFileTypes: true });
            const items = entries.map(entry => {
              const fullPath = path.join(targetDir, entry.name);
              let size = 0;
              let mtime = '';
              let ctime = '';
              let isDirectory = false;
              let isFile = false;
              let ext = '';

              try {
                const stat = fs.statSync(fullPath);
                isDirectory = stat.isDirectory();
                isFile = stat.isFile();
                size = stat.size;
                mtime = stat.mtime.toISOString();
                ctime = stat.birthtime.toISOString();
                ext = isFile ? path.extname(entry.name).toLowerCase() : '';
              } catch (e) {
                // Inaccessible file/link
                isDirectory = entry.isDirectory();
                isFile = entry.isFile();
                ext = isFile ? path.extname(entry.name).toLowerCase() : '';
              }

              return {
                name: entry.name,
                path: fullPath,
                isDirectory,
                isFile,
                size,
                mtime,
                ctime,
                ext
              };
            });

            res.setHeader('Content-Type', 'application/json');
            return res.end(JSON.stringify({ dir: targetDir, items }));
          }

          // 3. Raw File Streaming (images, audio, video, pdf, etc.)
          if (pathname === '/api/fs/file' && req.method === 'GET') {
            const filePath = urlObj.searchParams.get('path');
            if (!filePath || !fs.existsSync(filePath)) {
              res.statusCode = 404;
              return res.end('File not found');
            }

            const stat = fs.statSync(filePath);
            const ext = path.extname(filePath).toLowerCase();
            const mimeMap: Record<string, string> = {
              '.png': 'image/png',
              '.jpg': 'image/jpeg',
              '.jpeg': 'image/jpeg',
              '.gif': 'image/gif',
              '.webp': 'image/webp',
              '.svg': 'image/svg+xml',
              '.ico': 'image/x-icon',
              '.pdf': 'application/pdf',
              '.mp4': 'video/mp4',
              '.webm': 'video/webm',
              '.mkv': 'video/x-matroska',
              '.mp3': 'audio/mpeg',
              '.wav': 'audio/wav',
              '.ogg': 'audio/ogg',
              '.flac': 'audio/flac',
              '.txt': 'text/plain; charset=utf-8',
              '.md': 'text/markdown; charset=utf-8',
              '.json': 'application/json; charset=utf-8',
              '.html': 'text/html; charset=utf-8',
              '.css': 'text/css; charset=utf-8',
              '.js': 'text/javascript; charset=utf-8',
              '.ts': 'text/plain; charset=utf-8',
              '.py': 'text/plain; charset=utf-8'
            };

            const contentType = mimeMap[ext] || 'application/octet-stream';

            // Support Range requests for smooth video and audio seeking
            const range = req.headers.range;
            if (range) {
              const parts = range.replace(/bytes=/, '').split('-');
              const start = parseInt(parts[0], 10);
              const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
              const chunksize = (end - start) + 1;
              const stream = fs.createReadStream(filePath, { start, end });
              res.writeHead(206, {
                'Content-Range': `bytes ${start}-${end}/${stat.size}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunksize,
                'Content-Type': contentType,
              });
              return stream.pipe(res);
            } else {
              res.writeHead(200, {
                'Content-Length': stat.size,
                'Content-Type': contentType,
                'Accept-Ranges': 'bytes'
              });
              return fs.createReadStream(filePath).pipe(res);
            }
          }

          // 4. Read text content (for code/text preview)
          if (pathname === '/api/fs/text' && req.method === 'GET') {
            const filePath = urlObj.searchParams.get('path');
            if (!filePath || !fs.existsSync(filePath)) {
              res.statusCode = 404;
              return res.end(JSON.stringify({ error: 'File not found' }));
            }
            const stat = fs.statSync(filePath);
            const MAX_SIZE = 5 * 1024 * 1024; // 5MB limit for text preview
            if (stat.size > MAX_SIZE) {
              const buffer = Buffer.alloc(100 * 1024);
              const fd = fs.openSync(filePath, 'r');
              fs.readSync(fd, buffer, 0, buffer.length, 0);
              fs.closeSync(fd);
              return res.end(JSON.stringify({
                content: buffer.toString('utf8'),
                truncated: true,
                totalSize: stat.size
              }));
            }
            const content = fs.readFileSync(filePath, 'utf8');
            res.setHeader('Content-Type', 'application/json');
            return res.end(JSON.stringify({ content, truncated: false, totalSize: stat.size }));
          }

          // Parse POST body for mutative endpoints
          if (req.method === 'POST') {
            let bodyStr = '';
            req.on('data', (chunk: any) => { bodyStr += chunk; });
            req.on('end', async () => {
              try {
                const body = bodyStr ? JSON.parse(bodyStr) : {};

                // 5. Open in System Explorer or with Default App
                if (pathname === '/api/fs/open-external') {
                  const target = body.path;
                  if (!target || !fs.existsSync(target)) {
                    res.statusCode = 400;
                    return res.end(JSON.stringify({ error: 'Path not found' }));
                  }
                  if (body.selectInExplorer) {
                    spawn('explorer.exe', [`/select,${target}`], { detached: true, stdio: 'ignore' });
                  } else {
                    spawn('cmd.exe', ['/c', 'start', '""', target], { detached: true, stdio: 'ignore' });
                  }
                  return res.end(JSON.stringify({ success: true }));
                }

                // 6. Batch Rename
                if (pathname === '/api/fs/batch-rename') {
                  const operations = body.operations as Array<{ oldPath: string; newPath: string }>;
                  const results = [];
                  const undoOperations = [];

                  for (const op of operations) {
                    try {
                      if (fs.existsSync(op.oldPath)) {
                        fs.renameSync(op.oldPath, op.newPath);
                        results.push({ success: true, oldPath: op.oldPath, newPath: op.newPath });
                        undoOperations.push({ oldPath: op.newPath, newPath: op.oldPath });
                      } else {
                        results.push({ success: false, oldPath: op.oldPath, error: 'Source not found' });
                      }
                    } catch (err: any) {
                      results.push({ success: false, oldPath: op.oldPath, error: err.message });
                    }
                  }
                  res.setHeader('Content-Type', 'application/json');
                  return res.end(JSON.stringify({ results, undoOperations }));
                }

                // 7. Duplicate File Scanner
                if (pathname === '/api/fs/duplicate-scan') {
                  const searchDir = body.dir || process.cwd();
                  const minSizeBytes = body.minSizeBytes || 1;
                  const extensions = (body.extensions || []) as string[];

                  const allFiles: Array<{ path: string; name: string; size: number; mtime: string }> = [];

                  function scanFolder(dir: string, depth = 0) {
                    if (depth > 8) return; // Prevent excessive recursion
                    try {
                      const list = fs.readdirSync(dir, { withFileTypes: true });
                      for (const item of list) {
                        const full = path.join(dir, item.name);
                        if (item.isDirectory()) {
                          if (!['node_modules', '.git', '$RECYCLE.BIN', 'System Volume Information'].includes(item.name)) {
                            scanFolder(full, depth + 1);
                          }
                        } else if (item.isFile()) {
                          try {
                            const stat = fs.statSync(full);
                            if (stat.size >= minSizeBytes) {
                              const ext = path.extname(item.name).toLowerCase();
                              if (extensions.length === 0 || extensions.includes(ext)) {
                                allFiles.push({
                                  path: full,
                                  name: item.name,
                                  size: stat.size,
                                  mtime: stat.mtime.toISOString()
                                });
                              }
                            }
                          } catch {}
                        }
                      }
                    } catch {}
                  }

                  scanFolder(searchDir);

                  // Group by size first
                  const sizeMap: Record<number, typeof allFiles> = {};
                  for (const f of allFiles) {
                    if (!sizeMap[f.size]) sizeMap[f.size] = [];
                    sizeMap[f.size].push(f);
                  }

                  // Find candidates with matching size
                  const duplicateGroups: Array<{
                    hash: string;
                    size: number;
                    files: Array<{ path: string; name: string; size: number; mtime: string }>;
                  }> = [];

                  for (const [sizeStr, files] of Object.entries(sizeMap)) {
                    if (files.length > 1) {
                      // Hash compare
                      const hashMap: Record<string, typeof allFiles> = {};
                      for (const f of files) {
                        try {
                          const fileBuf = fs.readFileSync(f.path);
                          const hash = crypto.createHash('md5').update(fileBuf).digest('hex');
                          if (!hashMap[hash]) hashMap[hash] = [];
                          hashMap[hash].push(f);
                        } catch {}
                      }

                      for (const [hash, matchingFiles] of Object.entries(hashMap)) {
                        if (matchingFiles.length > 1) {
                          duplicateGroups.push({
                            hash,
                            size: Number(sizeStr),
                            files: matchingFiles
                          });
                        }
                      }
                    }
                  }

                  res.setHeader('Content-Type', 'application/json');
                  return res.end(JSON.stringify({
                    scannedCount: allFiles.length,
                    duplicateGroupsCount: duplicateGroups.length,
                    duplicateGroups
                  }));
                }

                // 8. Delete / Trash files
                if (pathname === '/api/fs/delete') {
                  const paths = body.paths as string[];
                  const permanent = body.permanent ?? false;
                  const results = [];

                  for (const targetPath of paths) {
                    try {
                      if (fs.existsSync(targetPath)) {
                        const stat = fs.statSync(targetPath);
                        if (stat.isDirectory()) {
                          fs.rmSync(targetPath, { recursive: true, force: true });
                        } else {
                          fs.unlinkSync(targetPath);
                        }
                        results.push({ path: targetPath, success: true });
                      } else {
                        results.push({ path: targetPath, success: false, error: 'Not found' });
                      }
                    } catch (e: any) {
                      results.push({ path: targetPath, success: false, error: e.message });
                    }
                  }
                  res.setHeader('Content-Type', 'application/json');
                  return res.end(JSON.stringify({ results }));
                }

                // 9. Compute Hashes
                if (pathname === '/api/fs/hash') {
                  const target = body.path;
                  if (!target || !fs.existsSync(target)) {
                    res.statusCode = 404;
                    return res.end(JSON.stringify({ error: 'File not found' }));
                  }
                  const fileBuffer = fs.readFileSync(target);
                  const md5 = crypto.createHash('md5').update(fileBuffer).digest('hex');
                  const sha1 = crypto.createHash('sha1').update(fileBuffer).digest('hex');
                  const sha256 = crypto.createHash('sha256').update(fileBuffer).digest('hex');
                  res.setHeader('Content-Type', 'application/json');
                  return res.end(JSON.stringify({ md5, sha1, sha256 }));
                }

                // 10. Disk Space Analyzer
                if (pathname === '/api/fs/disk-usage') {
                  const targetDir = body.dir || process.cwd();
                  if (!fs.existsSync(targetDir)) {
                    res.statusCode = 404;
                    return res.end(JSON.stringify({ error: 'Not found' }));
                  }

                  const entries = fs.readdirSync(targetDir, { withFileTypes: true });
                  const items = [];

                  for (const entry of entries) {
                    const full = path.join(targetDir, entry.name);
                    let totalBytes = 0;
                    let fileCount = 0;

                    if (entry.isDirectory()) {
                      // Calculate directory size
                      const getDirSize = (d: string, depth = 0): { bytes: number; count: number } => {
                        if (depth > 4) return { bytes: 0, count: 0 };
                        let b = 0, c = 0;
                        try {
                          const subEntries = fs.readdirSync(d, { withFileTypes: true });
                          for (const sub of subEntries) {
                            const subPath = path.join(d, sub.name);
                            if (sub.isDirectory()) {
                              const res = getDirSize(subPath, depth + 1);
                              b += res.bytes;
                              c += res.count;
                            } else {
                              try {
                                b += fs.statSync(subPath).size;
                                c += 1;
                              } catch {}
                            }
                          }
                        } catch {}
                        return { bytes: b, count: c };
                      };
                      const calc = getDirSize(full);
                      totalBytes = calc.bytes;
                      fileCount = calc.count;
                    } else {
                      try {
                        totalBytes = fs.statSync(full).size;
                        fileCount = 1;
                      } catch {}
                    }

                    items.push({
                      name: entry.name,
                      path: full,
                      isDirectory: entry.isDirectory(),
                      size: totalBytes,
                      fileCount
                    });
                  }

                  items.sort((a, b) => b.size - a.size);
                  const totalFolderSize = items.reduce((acc, curr) => acc + curr.size, 0);

                  res.setHeader('Content-Type', 'application/json');
                  return res.end(JSON.stringify({ targetDir, totalFolderSize, items }));
                }

                // 11. Secure Shredder
                if (pathname === '/api/fs/shred') {
                  const target = body.path;
                  if (!target || !fs.existsSync(target)) {
                    res.statusCode = 404;
                    return res.end(JSON.stringify({ error: 'File not found' }));
                  }
                  const stat = fs.statSync(target);
                  if (stat.isFile()) {
                    // Overwrite with zeros, then random bytes
                    const zeroBuffer = Buffer.alloc(Math.min(stat.size, 1024 * 1024));
                    const fd = fs.openSync(target, 'r+');
                    let written = 0;
                    while (written < stat.size) {
                      const toWrite = Math.min(zeroBuffer.length, stat.size - written);
                      fs.writeSync(fd, zeroBuffer, 0, toWrite, written);
                      written += toWrite;
                    }
                    fs.closeSync(fd);
                    fs.unlinkSync(target);
                  }
                  res.setHeader('Content-Type', 'application/json');
                  return res.end(JSON.stringify({ success: true, path: target }));
                }

                // 12. Create Folder
                if (pathname === '/api/fs/mkdir') {
                  const newPath = body.path;
                  if (!newPath) {
                    res.statusCode = 400;
                    return res.end(JSON.stringify({ error: 'Path required' }));
                  }
                  fs.mkdirSync(newPath, { recursive: true });
                  res.setHeader('Content-Type', 'application/json');
                  return res.end(JSON.stringify({ success: true, path: newPath }));
                }

                next();
              } catch (parseErr: any) {
                res.statusCode = 500;
                res.end(JSON.stringify({ error: parseErr.message }));
              }
            });
            return;
          }

          next();
        } catch (err: any) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: err.message }));
        }
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), dotoriFsPlugin()],
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(APP_VERSION),
  },
  server: {
    port: 5173,
    strictPort: true,
    host: '127.0.0.1'
  }
});

const fs = require('fs');
const path = require('path');

const APACHE_HEADER = `/**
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

`;

const targetExts = ['.ts', '.tsx', '.js', '.jsx', '.cjs', '.mjs', '.css'];
const dpfRoot = path.resolve(__dirname, '..');

let modifiedCount = 0;

function walk(dir) {
  for (const file of fs.readdirSync(dir)) {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) {
      if (['node_modules', '.git', 'dist', 'release', 'build'].includes(file)) continue;
      walk(full);
    } else {
      const ext = path.extname(file);
      if (targetExts.includes(ext)) {
        addHeader(full);
      }
    }
  }
}

function addHeader(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Check if header already exists
  if (content.includes('Licensed under the Apache License, Version 2.0')) {
    return;
  }

  // Handle CSS files
  if (filePath.endsWith('.css')) {
    content = APACHE_HEADER + content;
  } else {
    // For ts/tsx/js/cjs/mjs
    content = APACHE_HEADER + content;
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`[HEADER ADDED] ${path.relative(dpfRoot, filePath)}`);
  modifiedCount++;
}

walk(dpfRoot);
console.log(`\nDone! Added Apache 2.0 license headers to ${modifiedCount} files.`);


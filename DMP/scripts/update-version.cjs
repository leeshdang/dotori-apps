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

const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const yyyy = now.getFullYear();
const mm = pad(now.getMonth() + 1);
const dd = pad(now.getDate());
const hh = pad(now.getHours());
const min = pad(now.getMinutes());
const versionStr = `DMP-${yyyy}${mm}${dd}_${hh}${min}`;

// 1. Update src/version.json
try {
  if (!fs.existsSync(path.resolve(__dirname, '../src'))) {
    fs.mkdirSync(path.resolve(__dirname, '../src'), { recursive: true });
  }
  fs.writeFileSync(
    path.resolve(__dirname, '../src/version.json'),
    JSON.stringify({ version: versionStr, timestamp: Date.now() }, null, 2),
    'utf-8'
  );
} catch (e) {
  console.error(e);
}

// 2. Update package.json dotoriVersion
try {
  const pkgPath = path.resolve(__dirname, '../package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  pkg.dotoriVersion = versionStr;
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2), 'utf-8');
} catch (e) {
  console.error(e);
}

console.log(`[Dotori DMP Version Synchronized]: ${versionStr}`);

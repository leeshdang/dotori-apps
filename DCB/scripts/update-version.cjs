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

function getKSTDate() {
  const now = new Date();
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  const kstOffset = 9 * 60 * 60000;
  return new Date(utc + kstOffset);
}

const pad = (n) => String(n).padStart(2, '0');
const kst = getKSTDate();
const yyyy = kst.getFullYear();
const mm = pad(kst.getMonth() + 1);
const dd = pad(kst.getDate());
const hh = pad(kst.getHours());
const min = pad(kst.getMinutes());

const versionStr = `DCB-${yyyy}${mm}${dd}_${hh}${min}`;

const targetDir = path.join(__dirname, '../src');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

fs.writeFileSync(
  path.join(targetDir, 'version.json'),
  JSON.stringify({ version: versionStr, updatedAt: new Date().toISOString() }, null, 2)
);

console.log(`[Version Auto-Update] Version updated to: ${versionStr}`);

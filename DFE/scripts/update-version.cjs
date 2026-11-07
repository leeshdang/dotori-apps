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

function getDotoriVersion(prefix = 'DFE') {
  // Current time in Asia/Seoul (KST, UTC+9)
  const now = new Date();
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  const kst = new Date(utc + (3600000 * 9));

  const pad = (n) => String(n).padStart(2, '0');
  const yyyy = kst.getFullYear();
  const mm = pad(kst.getMonth() + 1);
  const dd = pad(kst.getDate());
  const hh = pad(kst.getHours());
  const min = pad(kst.getMinutes());

  return `${prefix}-${yyyy}${mm}${dd}_${hh}${min}`;
}

const version = getDotoriVersion('DFE');
const targetFile = path.join(__dirname, '..', 'src', 'version.json');

fs.mkdirSync(path.dirname(targetFile), { recursive: true });
fs.writeFileSync(
  targetFile,
  JSON.stringify({ version, generatedAt: new Date().toISOString() }, null, 2),
  'utf8'
);

console.log(`[Dotori Version Update] Version generated: ${version} -> src/version.json`);

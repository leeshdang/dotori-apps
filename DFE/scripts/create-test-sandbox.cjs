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

const sandbox = path.join(__dirname, '..', 'test-sandbox');
fs.mkdirSync(sandbox, { recursive: true });

// Subdirectories
const subfolders = ['documents', 'images', 'code', 'duplicates_sub', 'messy_names'];
for (const sf of subfolders) {
  fs.mkdirSync(path.join(sandbox, sf), { recursive: true });
}

// 1. Text & Markdown
fs.writeFileSync(
  path.join(sandbox, 'documents', 'readme.txt'),
  'Hello Dotori File Explorer!\nThis is a sample text file to test instant preview.\nIt contains multiple lines of plain text.\nLine 4\nLine 5\nLine 6'
);

fs.writeFileSync(
  path.join(sandbox, 'documents', 'guide.md'),
  '# Dotori File Explorer Guide\n\nWelcome to **DFE**!\n\n## Key Features\n- 100% duplicate file detection\n- Fast multi-rule batch renamer\n- Instant right-panel file preview\n- Visual storage analyzer\n\n### Usage Tips\n1. Select any file to inspect its content.\n2. Use the top tabs to switch tools.'
);

// 2. Code files
fs.writeFileSync(
  path.join(sandbox, 'code', 'example.ts'),
  `export interface User {\n  id: string;\n  name: string;\n  email: string;\n  role: 'admin' | 'user';\n}\n\nexport function greetUser(u: User): string {\n  return \`Welcome \${u.name} (\${u.email})!\`;\n}`
);

fs.writeFileSync(
  path.join(sandbox, 'code', 'script.py'),
  `import os\nimport sys\n\ndef main():\n    print("Running DFE Python helper")\n    print(f"Platform: {sys.platform}")\n\nif __name__ == '__main__':\n    main()`
);

fs.writeFileSync(
  path.join(sandbox, 'code', 'data.json'),
  JSON.stringify({
    project: 'Dotori File Explorer',
    version: '1.0.0',
    features: ['duplicates', 'batch-rename', 'preview', 'disk-usage', 'favorites'],
    developer: 'leeshdang@gmail.com'
  }, null, 2)
);

// 3. Create real duplicate files to test duplicate finder!
const dupContentA = 'EXACT_DUPLICATE_CONTENT_CLUSTER_A_DOTORI_TOOLS_TEST_12345';
const dupContentB = 'EXACT_DUPLICATE_CONTENT_CLUSTER_B_HIGH_RESOLUTION_ASSET_XYZ987654321';

fs.writeFileSync(path.join(sandbox, 'file_alpha_original.txt'), dupContentA);
fs.writeFileSync(path.join(sandbox, 'documents', 'file_alpha_copy.txt'), dupContentA);
fs.writeFileSync(path.join(sandbox, 'duplicates_sub', 'file_alpha_backup.txt'), dupContentA);

fs.writeFileSync(path.join(sandbox, 'file_beta_1.txt'), dupContentB);
fs.writeFileSync(path.join(sandbox, 'duplicates_sub', 'file_beta_2.txt'), dupContentB);

// 4. Create files for batch renaming test
fs.writeFileSync(path.join(sandbox, 'messy_names', 'IMG_001_raw.jpg'), 'fake_image_bytes_1');
fs.writeFileSync(path.join(sandbox, 'messy_names', 'IMG_002_raw.jpg'), 'fake_image_bytes_2');
fs.writeFileSync(path.join(sandbox, 'messy_names', 'IMG_003_raw.jpg'), 'fake_image_bytes_3');
fs.writeFileSync(path.join(sandbox, 'messy_names', 'IMG_004_raw.jpg'), 'fake_image_bytes_4');
fs.writeFileSync(path.join(sandbox, 'messy_names', 'REPORT_2026_DRAFT.DOCX'), 'fake_doc_bytes');

// 5. Copy official icon as test images
const masterIcon = path.join(__dirname, '..', 'build', 'icon.png');
if (fs.existsSync(masterIcon)) {
  fs.copyFileSync(masterIcon, path.join(sandbox, 'images', 'sample_dotori_icon.png'));
  // Create image duplicate
  fs.copyFileSync(masterIcon, path.join(sandbox, 'duplicates_sub', 'dotori_icon_duplicate.png'));
}

console.log('[Test Sandbox] Successfully populated test files in:', sandbox);

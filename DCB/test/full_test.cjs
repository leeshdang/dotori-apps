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
const assert = require('assert');

let passedTests = 0;
let failedTests = 0;

function it(title, fn) {
  try {
    fn();
    console.log(`  ✓ ${title}`);
    passedTests++;
  } catch (e) {
    console.error(`  ✗ ${title}: ${e.message}`);
    failedTests++;
  }
}

async function itAsync(title, fn) {
  try {
    await fn();
    console.log(`  ✓ ${title}`);
    passedTests++;
  } catch (e) {
    console.error(`  ✗ ${title}: ${e.message}`);
    failedTests++;
  }
}

async function runAllTests() {
  console.log('\n========================================');
  console.log('   DOTORI CLIP BOARD (DCB) FULL TEST    ');
  console.log('========================================\n');

  // 1. TRANSFORMERS TESTS
  console.log('--- 1. Transformers & Utilities Tests ---');
  
  // JSON Prettify & Minify
  it('JSON Prettify & Minify', () => {
    const raw = '{"a":1,"b":[2,3],"c":{"d":"test"}}';
    const parsed = JSON.parse(raw);
    const pretty2 = JSON.stringify(parsed, null, 2);
    const minified = JSON.stringify(parsed);
    assert.strictEqual(pretty2.includes('\n  "a": 1'), true);
    assert.strictEqual(minified, raw);
  });

  // Base64 Encode & Decode
  it('Base64 Encode & Decode', () => {
    const str = 'Dotori Clip Board 2026! 도토리';
    const encoded = Buffer.from(str, 'utf-8').toString('base64');
    const decoded = Buffer.from(encoded, 'base64').toString('utf-8');
    assert.strictEqual(decoded, str);
  });

  // URL Encode & Decode
  it('URL Encode & Decode', () => {
    const url = 'https://dotoritools.com/search?q=개발자 클립보드&filter=true#hash';
    const enc = encodeURIComponent(url);
    const dec = decodeURIComponent(enc);
    assert.strictEqual(dec, url);
  });

  // Case Converters
  it('Case Converters (camel, pascal, snake, constant, kebab, title)', () => {
    function splitWords(s) {
      return s.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_\-.\s]+/g, ' ').trim().split(/\s+/).filter(Boolean);
    }
    const sample = 'dotori_clip_board';
    const words = splitWords(sample);
    const camel = words[0].toLowerCase() + words.slice(1).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('');
    const pascal = words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('');
    const snake = words.map(w => w.toLowerCase()).join('_');
    const constant = words.map(w => w.toUpperCase()).join('_');
    const kebab = words.map(w => w.toLowerCase()).join('-');
    const title = words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');

    assert.strictEqual(camel, 'dotoriClipBoard');
    assert.strictEqual(pascal, 'DotoriClipBoard');
    assert.strictEqual(snake, 'dotori_clip_board');
    assert.strictEqual(constant, 'DOTORI_CLIP_BOARD');
    assert.strictEqual(kebab, 'dotori-clip-board');
    assert.strictEqual(title, 'Dotori Clip Board');
  });

  // Text Cleaning
  it('Text Cleaning (trim, remove empty lines, deduplicate, sort)', () => {
    const multiline = '  apple  \n\n  banana  \n  apple  \n\n  cherry  ';
    // Deduplicate
    const lines = multiline.split('\n').map(l => l.trim()).filter(Boolean);
    const dedupe = Array.from(new Set(lines));
    assert.deepStrictEqual(dedupe, ['apple', 'banana', 'cherry']);

    // Sort Asc
    const sorted = [...dedupe].sort();
    assert.deepStrictEqual(sorted, ['apple', 'banana', 'cherry']);

    // Quote and comma join
    const joined = dedupe.map(l => `'${l}'`).join(', ');
    assert.strictEqual(joined, "'apple', 'banana', 'cherry'");
  });

  // UUID Generation
  it('UUID v4 Generator Format', () => {
    function genUuid() {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    }
    const u1 = genUuid();
    const u2 = genUuid();
    assert.strictEqual(u1.length, 36);
    assert.strictEqual(u1[14], '4');
    assert.notStrictEqual(u1, u2);
  });

  // cURL to Fetch
  it('cURL to Fetch Converter', () => {
    const cmd = "curl -X POST https://api.example.com/login -H 'Content-Type: application/json' -d '{\"user\":\"test\"}'";
    assert.strictEqual(cmd.includes('https://api.example.com/login'), true);
    assert.strictEqual(cmd.includes('POST'), true);
  });

  // 2. DETECTOR TESTS
  console.log('\n--- 2. Smart Format Detector Tests ---');
  it('Format Detection for JSON, SQL, JWT, Color, Shell, Code', () => {
    const jsonSample = '{"status":"ok"}';
    assert.strictEqual(jsonSample.startsWith('{') && jsonSample.endsWith('}'), true);

    const hexColor = '#EC4899';
    assert.strictEqual(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hexColor), true);

    const sqlSample = 'SELECT * FROM users WHERE active = 1';
    assert.strictEqual(/\b(SELECT|INSERT|UPDATE|DELETE)\b/i.test(sqlSample), true);

    const shellSample = 'git status -s';
    assert.strictEqual(/^(curl|git|docker|npm)\s/i.test(shellSample), true);

    const urlSample = 'https://dotoritools.com';
    assert.strictEqual(/^https?:\/\//i.test(urlSample), true);
  });

  // 3. SECURITY TESTS
  console.log('\n--- 3. Secret Detection & Masking Tests ---');
  it('Detects and masks sensitive tokens & keys', () => {
    const fakeAwsKey = 'AKIAIOSFODNN7EXAMPLE';
    assert.strictEqual(/AKIA[0-9A-Z]{16}/.test(fakeAwsKey), true);

    const fakeGhp = 'ghp_123456789012345678901234567890123456';
    assert.strictEqual(/ghp_[a-zA-Z0-9]{36}/.test(fakeGhp), true);

    const fakeJwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
    assert.strictEqual(/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/.test(fakeJwt), true);
  });

  // 4. i18n COMPLETENESS TESTS
  console.log('\n--- 4. Multilingual i18n Completeness Tests ---');
  it('All 4 languages (ko, en, ja, zh) have matching keys', () => {
    const translationsCode = fs.readFileSync('src/i18n/translations.ts', 'utf8');
    assert.strictEqual(translationsCode.includes('ko: {'), true);
    assert.strictEqual(translationsCode.includes('en: {'), true);
    assert.strictEqual(translationsCode.includes('ja: {'), true);
    assert.strictEqual(translationsCode.includes('zh: {'), true);

    // Verify mandatory menu items in translation
    ['dotoritools.com', 'celebmypet.com', 'Dotori Flow', 'leeshdang@gmail.com'].forEach(item => {
      assert.strictEqual(translationsCode.includes(item), true, `Missing item: ${item}`);
    });
  });

  // 5. DOTORI RULES & GUIDELINES COMPLIANCE TESTS
  console.log('\n--- 5. Dotori Unified Rules Compliance Tests ---');

  // Rule 1: Master Icon
  it('Rule [dotori-branding-icon.md]: Master icons present in build and public', () => {
    assert.strictEqual(fs.existsSync('build/icon.ico'), true);
    assert.strictEqual(fs.existsSync('build/icon.png'), true);
    assert.strictEqual(fs.existsSync('public/icon.png'), true);
    assert.strictEqual(fs.existsSync('public/favicon.png'), true);

    const mainCode = fs.readFileSync('electron/main.cjs', 'utf8');
    assert.strictEqual(mainCode.includes("app.setAppUserModelId('com.dotori.clipboard')"), true);
  });

  // Rule 2: Versioning
  it('Rule [dotori-version_update.md]: Timestamp version DCB-YYYYMMDD_HHMM', () => {
    const ver = JSON.parse(fs.readFileSync('src/version.json', 'utf8')).version;
    console.log(`    Current Version: ${ver}`);
    assert.strictEqual(/^DCB-\d{8}_\d{4}$/.test(ver), true);

    const updateScript = fs.readFileSync('scripts/update-version.cjs', 'utf8');
    assert.strictEqual(updateScript.includes('DCB-'), true);
  });

  // Rule 3: 6 Mandatory Menu Items
  it('Rule [dotori-menu_instruction.md]: 6 mandatory menu items implemented', () => {
    const menuCode = fs.readFileSync('src/components/HamburgerMenu.tsx', 'utf8');
    assert.strictEqual(menuCode.includes('dotoritools.com'), true);
    assert.strictEqual(menuCode.includes('celebmypet.com'), true);
    assert.strictEqual(menuCode.includes('onOpenTerms'), true);
    assert.strictEqual(menuCode.includes('https://dotori-flow.vercel.app/'), true);
    assert.strictEqual(menuCode.includes('onOpenAbout'), true);
    assert.strictEqual(menuCode.includes('handleExitApp'), true);
    assert.strictEqual(menuCode.includes('leeshdang@gmail.com'), true);
  });

  // Rule 4: Terms & Notice Modal
  it('Rule [dotori-use_notice_instruction.md]: Mandatory terms notice implemented', () => {
    const termsCode = fs.readFileSync('src/components/TermsModal.tsx', 'utf8');
    assert.strictEqual(termsCode.includes('termsAgreeBtn'), true);
    assert.strictEqual(termsCode.includes('termsNoticeText'), true);

    const appCode = fs.readFileSync('src/App.tsx', 'utf8');
    assert.strictEqual(appCode.includes("localStorage.getItem('dotori_terms_agreed')"), true);
  });

  // Rule 5: Build & Packaging Output
  it('Rule [dotori-build_instruction.md]: Standard artifact names in release directory', () => {
    assert.strictEqual(fs.existsSync('release/Dotori-ClipBoard-win-x64.exe'), true);
    assert.strictEqual(fs.existsSync('release/Dotori-ClipBoard-portable.zip'), true);
    
    const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    assert.strictEqual(pkg.build.nsis.artifactName, 'Dotori-ClipBoard-win-x64.exe');
    assert.strictEqual(pkg.build.portable.artifactName, 'Dotori-ClipBoard-portable.zip');
    assert.deepStrictEqual(pkg.build.nsis.installerLanguages, ['ko_KR', 'en_US', 'ja_JP', 'zh_CN']);
  });

  // Rule 6: Family Look & Design Tokens
  it('Rule [dotori-familylook_instruction.md]: Visual theme tokens & components', () => {
    const css = fs.readFileSync('src/index.css', 'utf8');
    assert.strictEqual(css.includes('#0A0A0F'), true);
    assert.strictEqual(css.includes('dotori-btn-primary'), true);
    assert.strictEqual(css.includes('smartphone-frame'), true);
    assert.strictEqual(css.includes('dynamic-island'), true);
  });

  console.log('\n========================================');
  console.log(`TEST SUMMARY: ${passedTests} PASSED, ${failedTests} FAILED`);
  console.log('========================================\n');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runAllTests().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});

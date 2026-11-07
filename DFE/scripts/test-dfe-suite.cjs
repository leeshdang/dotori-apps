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
const http = require('http');
const crypto = require('crypto');

// Automated comprehensive test suite for Dotori File Explorer (DFE)
async function request(method, pathUrl, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(`http://127.0.0.1:5173${pathUrl}`);
    const req = http.request({
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('====================================================');
  console.log('   DOTORI FILE EXPLORER (DFE) - MASTER TEST SUITE   ');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // Test 1: Check Dynamic Version String Format
    console.log('--- Test 1: Dynamic Version Format Verification ---');
    const versionFile = path.join(__dirname, '..', 'src', 'version.json');
    assert(fs.existsSync(versionFile), 'src/version.json exists');
    const versionData = JSON.parse(fs.readFileSync(versionFile, 'utf8'));
    const versionRegex = /^DFE-\d{8}_\d{4}$/;
    assert(versionRegex.test(versionData.version), `Version string "${versionData.version}" matches DFE-YYYYMMDD_HHMM format`);

    // Test 2: Master Icon Verification
    console.log('\n--- Test 2: Master Icon & Branding Verification ---');
    const masterIconPng = path.join(__dirname, '..', 'build', 'icon.png');
    const masterIconIco = path.join(__dirname, '..', 'build', 'icon.ico');
    assert(fs.existsSync(masterIconPng), 'build/icon.png exists (Master Icon)');
    assert(fs.existsSync(masterIconIco), 'build/icon.ico exists (Windows Executable Icon)');
    const icoStat = fs.statSync(masterIconIco);
    assert(icoStat.size > 1000, `build/icon.ico has valid byte size: ${icoStat.size} bytes`);

    // Test 3: System Drives API
    console.log('\n--- Test 3: System Drives API (/api/fs/drives) ---');
    const drivesRes = await request('GET', '/api/fs/drives');
    assert(drivesRes.status === 200, 'Drives API returned 200 OK');
    assert(Array.isArray(drivesRes.data.drives) && drivesRes.data.drives.length > 0, `Drives detected: ${drivesRes.data.drives.join(', ')}`);

    // Test 4: Directory Listing & Stats API
    console.log('\n--- Test 4: Directory Listing & Stats (/api/fs/list) ---');
    const listRes = await request('GET', '/api/fs/list?dir=D%3A%5CDFE%5Ctest-sandbox');
    assert(listRes.status === 200, 'Directory list API returned 200 OK');
    assert(Array.isArray(listRes.data.items) && listRes.data.items.length > 0, `Listed ${listRes.data.items.length} items in test-sandbox`);
    const hasDocuments = listRes.data.items.some(i => i.name === 'documents' && i.isDirectory);
    assert(hasDocuments, 'Found subfolder "documents" marked correctly as isDirectory');

    // Test 5: Text File Reading API
    console.log('\n--- Test 5: File Text Reading API (/api/fs/text) ---');
    const textRes = await request('GET', '/api/fs/text?path=D%3A%5CDFE%5Ctest-sandbox%5Cdocuments%5Cguide.md');
    assert(textRes.status === 200, 'Read text API returned 200 OK');
    assert(textRes.data.content && textRes.data.content.includes('# Dotori File Explorer Guide'), 'Markdown content retrieved accurately');

    // Test 6: Checksum Hash Calculator API
    console.log('\n--- Test 6: Hash Integrity Calculator (/api/fs/hash) ---');
    const hashRes = await request('POST', '/api/fs/hash', { path: 'D:\\DFE\\test-sandbox\\documents\\guide.md' });
    assert(hashRes.status === 200, 'Hash API returned 200 OK');
    assert(hashRes.data.md5 && hashRes.data.md5.length === 32, `MD5 computed: ${hashRes.data.md5}`);
    assert(hashRes.data.sha256 && hashRes.data.sha256.length === 64, `SHA-256 computed: ${hashRes.data.sha256}`);

    // Test 7: Duplicate File Scanner (2-Stage MD5 comparison)
    console.log('\n--- Test 7: Duplicate File Scanner (/api/fs/duplicate-scan) ---');
    const dupRes = await request('POST', '/api/fs/duplicate-scan', {
      dir: 'D:\\DFE\\test-sandbox',
      minSizeBytes: 1
    });
    assert(dupRes.status === 200, 'Duplicate scan API returned 200 OK');
    assert(dupRes.data.duplicateGroupsCount >= 2, `Discovered ${dupRes.data.duplicateGroupsCount} duplicate clusters (scanned ${dupRes.data.scannedCount} files)`);
    
    // Check that cluster alpha was found
    const clusterAlpha = dupRes.data.duplicateGroups.find(g => g.files.some(f => f.name.includes('file_alpha')));
    assert(clusterAlpha && clusterAlpha.files.length >= 2, `Cluster Alpha identified with ${clusterAlpha ? clusterAlpha.files.length : 0} duplicate files`);

    // Test 8: Batch Renamer & Live Operations
    console.log('\n--- Test 8: Batch File Renaming & Undo (/api/fs/batch-rename) ---');
    const messyDir = path.join(__dirname, '..', 'test-sandbox', 'messy_names');
    const originalFile1 = path.join(messyDir, 'IMG_001_raw.jpg');
    const targetFile1 = path.join(messyDir, 'Photo_001_processed.jpg');

    if (!fs.existsSync(originalFile1)) {
      fs.writeFileSync(originalFile1, 'test_batch_bytes');
    }

    const renameOps = [{ oldPath: originalFile1, newPath: targetFile1 }];
    const renameRes = await request('POST', '/api/fs/batch-rename', { operations: renameOps });
    assert(renameRes.status === 200, 'Batch rename API returned 200 OK');
    assert(fs.existsSync(targetFile1), 'Target file created with new name successfully');
    assert(!fs.existsSync(originalFile1), 'Original file renamed away');

    // Test 8.2: Undo Batch Renaming
    console.log('--- Test 8.2: Undo Batch Renaming ---');
    const undoRes = await request('POST', '/api/fs/batch-rename', { operations: renameRes.data.undoOperations });
    assert(undoRes.status === 200, 'Undo batch rename returned 200 OK');
    assert(fs.existsSync(originalFile1), 'Original filename restored successfully via Undo');
    assert(!fs.existsSync(targetFile1), 'Renamed file reverted');

    // Test 9: Storage Analyzer API
    console.log('\n--- Test 9: Storage Usage Analyzer (/api/fs/disk-usage) ---');
    const diskRes = await request('POST', '/api/fs/disk-usage', { dir: 'D:\\DFE\\test-sandbox' });
    assert(diskRes.status === 200, 'Disk usage API returned 200 OK');
    assert(diskRes.data.totalFolderSize > 0, `Total folder size computed: ${diskRes.data.totalFolderSize} bytes`);
    assert(diskRes.data.items.length > 0, `Ranked ${diskRes.data.items.length} items by storage size`);

    // Test 10: Secure File Shredder (Zero overwrite)
    console.log('\n--- Test 10: Secure File Shredder (/api/fs/shred) ---');
    const shredTarget = path.join(__dirname, '..', 'test-sandbox', 'temp_secret_shred.txt');
    fs.writeFileSync(shredTarget, 'SENSITIVE_SECRET_DATA_TO_BE_SHREDDED_COMPLETELY');
    assert(fs.existsSync(shredTarget), 'Temporary secret file created');

    const shredRes = await request('POST', '/api/fs/shred', { path: shredTarget });
    assert(shredRes.status === 200, 'Shred API returned 200 OK');
    assert(!fs.existsSync(shredTarget), 'File shredded and completely removed from disk');

    // Test 11: Duplicate Cleaning API (Removing duplicate copies)
    console.log('\n--- Test 11: Duplicate Cleaner Deletion ---');
    if (clusterAlpha && clusterAlpha.files.length >= 2) {
      const copyToDelete = clusterAlpha.files[1].path;
      const deleteRes = await request('POST', '/api/fs/delete', {
        paths: [copyToDelete],
        permanent: true
      });
      assert(deleteRes.status === 200, 'Delete duplicate API returned 200 OK');
      assert(!fs.existsSync(copyToDelete), `Duplicate copy successfully deleted: ${path.basename(copyToDelete)}`);
      assert(fs.existsSync(clusterAlpha.files[0].path), 'Original master copy preserved untouched');
    }

  } catch (err) {
    console.error('Test execution error:', err);
    failed++;
  }

  console.log('\n====================================================');
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();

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
const cp = require('child_process');
const https = require('https');

const owner = 'leeshdang';
const repo = 'dotori-apps';
const tag = 'v1.0.0';

function getGitHubToken() {
  const out = cp.execSync('git credential-manager get', { input: 'protocol=https\nhost=github.com\n' }).toString();
  const match = out.match(/password=(.+)/);
  if (!match) throw new Error('No password in git-credential-manager output');
  return match[1].trim();
}

function apiRequest(options, postData = null) {
  const token = getGitHubToken();
  return new Promise((resolve, reject) => {
    const defaultHeaders = {
      'User-Agent': 'Dotori-Release-Tool',
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/vnd.github.v3+json'
    };
    options.headers = Object.assign({}, defaultHeaders, options.headers || {});
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => resolve({ statusCode: res.statusCode, body }));
    });
    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

function uploadAssetWithCurl(uploadUrlTemplate, filePath, fileName) {
  const token = getGitHubToken();
  const rawUrl = uploadUrlTemplate.replace(/\{.*?\}$/, '');
  const targetUrl = `${rawUrl}?name=${encodeURIComponent(fileName)}`;

  const respFile = path.join(process.env.TEMP || '.', `gh_resp_${Date.now()}.json`);
  const cmd = `curl -s -w "\\n%{http_code}" -X POST "${targetUrl}" ` +
    `-H "Authorization: Bearer ${token}" ` +
    `-H "Content-Type: application/octet-stream" ` +
    `--data-binary "@${filePath.replace(/\\/g, '/')}" ` +
    `-o "${respFile.replace(/\\/g, '/')}"`;

  try {
    const output = cp.execSync(cmd, { maxBuffer: 1024 * 1024 * 50 }).toString().trim();
    const lines = output.split('\n');
    const code = lines[lines.length - 1].trim();
    let body = '';
    if (fs.existsSync(respFile)) {
      body = fs.readFileSync(respFile, 'utf8');
      fs.unlinkSync(respFile);
    }
    return { statusCode: parseInt(code.slice(-3), 10), body };
  } catch (e) {
    let body = '';
    if (fs.existsSync(respFile)) {
      body = fs.readFileSync(respFile, 'utf8');
      fs.unlinkSync(respFile);
    }
    return { statusCode: 500, body: body || e.message };
  }
}

async function run() {
  console.log('Fetching GitHub Release metadata for v1.0.0...');
  const relRes = await apiRequest({
    hostname: 'api.github.com',
    path: `/repos/${owner}/${repo}/releases/tags/${tag}`,
    method: 'GET'
  });
  
  if (relRes.statusCode !== 200) {
    console.error(`Failed to fetch release: ${relRes.statusCode}`, relRes.body);
    process.exit(1);
  }

  const release = JSON.parse(relRes.body);
  console.log(`Release ID: ${release.id}, Current Assets: ${release.assets.length}`);

  const ghMap = {};
  release.assets.forEach(a => { ghMap[a.name] = a; });

  const targets = [
    {
      name: 'Dotori-PDFStudio-win-x64.exe',
      path: 'D:/dotoritools/DPF/release/Dotori-PDFStudio-win-x64.exe'
    },
    {
      name: 'Dotori-PDFStudio-web.zip',
      path: 'D:/dotoritools/DPF/release/Dotori-PDFStudio-web.zip'
    }
  ];

  for (const item of targets) {
    if (!fs.existsSync(item.path)) {
      console.error(`Target not found: ${item.path}`);
      continue;
    }

    const stat = fs.statSync(item.path);
    const existing = ghMap[item.name];

    if (existing) {
      console.log(`Deleting existing release asset: ${item.name} (ID: ${existing.id})...`);
      await apiRequest({
        hostname: 'api.github.com',
        path: `/repos/${owner}/${repo}/releases/assets/${existing.id}`,
        method: 'DELETE'
      });
      console.log(` -> Existing asset deleted.`);
    }

    console.log(`Uploading ${item.name} (${(stat.size / 1024 / 1024).toFixed(2)} MB)...`);
    const upRes = uploadAssetWithCurl(release.upload_url, item.path, item.name);

    if (upRes.statusCode === 201) {
      const data = JSON.parse(upRes.body);
      console.log(`[SUCCESS] Uploaded: ${item.name} (Asset ID: ${data.id})`);
      console.log(`Download URL: ${data.browser_download_url}`);
    } else {
      console.error(`[FAIL] HTTP ${upRes.statusCode}:`, upRes.body);
    }
  }

  console.log('\nDPF assets release complete!');
}

run().catch(console.error);


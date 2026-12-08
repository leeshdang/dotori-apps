const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const https = require('https');

function getGitHubToken() {
  const out = cp.execSync('git credential-manager get', { input: 'protocol=https\nhost=github.com\n' }).toString();
  const match = out.match(/password=(.+)/);
  if (!match) throw new Error('No password in git-credential-manager output');
  return match[1].trim();
}

const token = getGitHubToken();
const owner = 'leeshdang';
const repo = 'dotori-apps';
const tag = 'v1.0.0';

function apiRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const defaultHeaders = {
      'User-Agent': 'NodeJS',
      'Authorization': 'Bearer ' + token,
      'Accept': 'application/vnd.github.v3+json'
    };
    options.headers = { ...defaultHeaders, ...options.headers };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        resolve({ statusCode: res.statusCode, headers: res.headers, body });
      });
    });
    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

function uploadAssetWithCurl(uploadUrl, filePath, name) {
  const url = uploadUrl.replace(/\{.*?\}$/, '') + '?name=' + encodeURIComponent(name);
  const respFile = path.join(__dirname, `resp_${Date.now()}.json`);
  if (fs.existsSync(respFile)) fs.unlinkSync(respFile);

  const cmd = `curl.exe -s -S --fail-with-body -o "${respFile}" -w "%{http_code}" -X POST -H "Authorization: Bearer ${token}" -H "Content-Type: application/octet-stream" --data-binary "@${filePath}" "${url}"`;

  try {
    const code = cp.execSync(cmd, { maxBuffer: 50 * 1024 * 1024, timeout: 1800000 }).toString().trim();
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

async function uploadReleaseAssets() {
  console.log('Fetching GitHub Release metadata for tag:', tag);
  const relRes = await apiRequest({
    hostname: 'api.github.com',
    path: `/repos/${owner}/${repo}/releases/tags/${tag}`,
    method: 'GET'
  });

  if (relRes.statusCode !== 200) {
    throw new Error(`Failed to get release: HTTP ${relRes.statusCode} - ${relRes.body}`);
  }

  const release = JSON.parse(relRes.body);
  console.log(`Release ID: ${release.id}, Assets count: ${release.assets.length}`);

  const ghMap = {};
  release.assets.forEach(a => { ghMap[a.name] = a; });

  const targets = [
    { name: 'Dotori-Zip-win-x64.exe', path: 'D:/Package/Dotori_Zip/Dotori-Zip-win-x64.exe', force: true },
    { name: 'Dotori-Zip-web.zip', path: 'D:/Package/Dotori_Zip/Dotori-Zip-web.zip', force: true }
  ];

  const results = [];

  for (const item of targets) {
    if (!fs.existsSync(item.path)) {
      console.log(`[SKIP] Missing file: ${item.path}`);
      continue;
    }

    const stat = fs.statSync(item.path);
    const existing = ghMap[item.name];

    if (existing) {
      console.log(`Deleting existing release asset: ${item.name} (ID: ${existing.id})...`);
      const delRes = await apiRequest({
        hostname: 'api.github.com',
        path: `/repos/${owner}/${repo}/releases/assets/${existing.id}`,
        method: 'DELETE'
      });
      console.log(` -> Deleted (HTTP ${delRes.statusCode})`);
    }

    console.log(`Uploading ${item.name} (${(stat.size / 1024 / 1024).toFixed(2)} MB)...`);
    const upRes = uploadAssetWithCurl(release.upload_url, item.path, item.name);

    if (upRes.statusCode === 201) {
      const data = JSON.parse(upRes.body);
      console.log(`[SUCCESS] Uploaded: ${item.name}`);
      results.push({
        file: item.name,
        size: (stat.size / 1024 / 1024).toFixed(2) + ' MB',
        status: existing ? 'REPLACED' : 'NEW UPLOAD',
        downloadUrl: data.browser_download_url
      });
    } else {
      console.error(`[FAIL] HTTP ${upRes.statusCode}:`, upRes.body);
      results.push({
        file: item.name,
        size: (stat.size / 1024 / 1024).toFixed(2) + ' MB',
        status: `FAILED (HTTP ${upRes.statusCode})`
      });
    }
  }

  console.log('\n======================================================');
  console.log('       Dotori Zip GitHub Release Upload Report        ');
  console.log('======================================================');
  console.table(results);
}

uploadReleaseAssets().catch(err => {
  console.error('Fatal upload error:', err);
  process.exit(1);
});


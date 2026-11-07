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

const { spawn } = require('child_process');
const http = require('http');

function checkViteReady(callback) {
  const req = http.get('http://127.0.0.1:5173', (res) => {
    callback(true);
  });
  req.on('error', () => {
    setTimeout(() => checkViteReady(callback), 500);
  });
}

console.log('[Electron Launcher] Waiting for Vite dev server on http://127.0.0.1:5173...');
checkViteReady(() => {
  console.log('[Electron Launcher] Vite is ready! Launching Electron...');
  const electronProcess = spawn('npx', ['electron', '.'], {
    shell: true,
    stdio: 'inherit',
    env: { ...process.env, NODE_ENV: 'development' }
  });

  electronProcess.on('close', (code) => {
    process.exit(code || 0);
  });
});

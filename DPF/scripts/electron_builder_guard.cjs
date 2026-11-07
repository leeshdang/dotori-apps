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

/**
 * Dotori Tools - Electron Builder Windows Guard
 * 
 * Any invocation of electron-builder for Windows (in any IDE, CLI, or task)
 * is intercepted here and redirected to the ultra-lightweight WebView2 builder.
 */

const cp = require('child_process');
const path = require('path');

module.exports = async function (context) {
  const platform = context.electronPlatformName || (context.packager && context.packager.platform && context.packager.platform.name);

  if (platform === 'win32' || platform === 'windows') {
    console.log('\n================================================================');
    console.log(' [GUARD] Intercepting Windows Electron build!                   ');
    console.log(' [GUARD] Redirecting to WebView2 Ultra-Lightweight Builder...  ');
    console.log('================================================================\n');

    const projectDir = context.packager ? context.packager.projectDir : process.cwd();
    const script = path.join(projectDir, 'scripts', 'build_win_webview2.cjs');

    try {
      cp.execSync(`node "${script}"`, { stdio: 'inherit' });
      console.log('\n[GUARD] ✓ WebView2 ultra-lightweight installer generated successfully!');
      console.log('[GUARD] Cancelling heavy Chromium electron-builder execution (Exit 0).\n');
      process.exit(0);
    } catch (err) {
      console.error('\n[GUARD] ❌ Failed to run WebView2 builder:', err);
      process.exit(1);
    }
  }
};


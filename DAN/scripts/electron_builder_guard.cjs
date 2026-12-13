/**
 * Dotori Tools - Electron Builder Windows Guard
 *
 * Any invocation of electron-builder for Windows (in any IDE, CLI, or task)
 * is intercepted here and redirected to the ultra-lightweight WebView2 builder.
 */

const cp = require('child_process');
const path = require('path');

module.exports = async function (context) {
  const platform =
    context.electronPlatformName ||
    (context.packager && context.packager.platform && context.packager.platform.name);

  if (platform === 'win32' || platform === 'windows') {
    console.log('\n================================================================');
    console.log(' [GUARD] Intercepting Windows Electron build!                   ');
    console.log(' [GUARD] Redirecting to WebView2 Ultra-Lightweight Builder...  ');
    console.log('================================================================\n');

    const projectDir = context.packager ? context.packager.projectDir : process.cwd();
    const script = path.join(projectDir, 'scripts', 'build_win_webview2.cjs');

    try {
      cp.execSync(`node "${script}"`, { stdio: 'inherit' });
      console.log('\n[GUARD] WebView2 ultra-lightweight installer generated successfully!');
      console.log('[GUARD] Cancelling heavy Chromium electron-builder execution (Exit 0).\n');
      process.exit(0);
    } catch (err) {
      console.error('\n[GUARD] Failed to run WebView2 builder:', err);
      process.exit(1);
    }
  }
};

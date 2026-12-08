const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const dicDir = 'D:/dotoritools/DIC';
const binBase = 'D:/packing/DotoriHost/bin_base';
const pkgDir = 'D:/Package/Dotori_Image_Converter';
const releaseDir = 'D:/dotoritools/DIC/release';

fs.mkdirSync(releaseDir, { recursive: true });
fs.mkdirSync(pkgDir, { recursive: true });

// 1. Web zip
const webZipRelease = path.join(releaseDir, 'Dotori-ImageConverter-web.zip');
const webZipPkg = path.join(pkgDir, 'Dotori-ImageConverter-web.zip');
if (fs.existsSync(webZipRelease)) fs.unlinkSync(webZipRelease);
cp.execSync(`powershell -Command "Compress-Archive -Path '${path.join(dicDir, 'dist', '*')}' -DestinationPath '${webZipRelease}' -Force"`, { stdio: 'inherit' });
fs.copyFileSync(webZipRelease, webZipPkg);
console.log('Web zip created:', fs.statSync(webZipRelease).size);

// 2. Portable zip
const tempPortable = path.join(dicDir, 'temp_portable');
if (fs.existsSync(tempPortable)) fs.rmSync(tempPortable, { recursive: true, force: true });
fs.mkdirSync(tempPortable, { recursive: true });

// Copy bin_base files
fs.cpSync(binBase, tempPortable, { recursive: true });
// Rename DotoriApp.exe to Dotori-ImageConverter.exe
fs.renameSync(path.join(tempPortable, 'DotoriApp.exe'), path.join(tempPortable, 'Dotori-ImageConverter.exe'));

// Copy app_config.json
const config = {
  Title: 'Dotori Image Converter',
  AppId: 'DIC',
  Width: 1140,
  Height: 760,
  MinWidth: 800,
  MinHeight: 550
};
fs.writeFileSync(path.join(tempPortable, 'app_config.json'), JSON.stringify(config, null, 2), 'utf8');

// Copy icon.ico
fs.copyFileSync(path.join(dicDir, 'build', 'icon.ico'), path.join(tempPortable, 'icon.ico'));

// Copy dist
fs.cpSync(path.join(dicDir, 'dist'), path.join(tempPortable, 'dist'), { recursive: true });

const portableZipRelease = path.join(releaseDir, 'Dotori-ImageConverter-portable.zip');
const portableZipPkg = path.join(pkgDir, 'Dotori-ImageConverter-portable.zip');
if (fs.existsSync(portableZipRelease)) fs.unlinkSync(portableZipRelease);
cp.execSync(`powershell -Command "Compress-Archive -Path '${path.join(tempPortable, '*')}' -DestinationPath '${portableZipRelease}' -Force"`, { stdio: 'inherit' });
fs.copyFileSync(portableZipRelease, portableZipPkg);
console.log('Portable zip created:', fs.statSync(portableZipRelease).size);

// Cleanup temp
fs.rmSync(tempPortable, { recursive: true, force: true });


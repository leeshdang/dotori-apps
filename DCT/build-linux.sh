#!/usr/bin/env bash
set -e

cd /mnt/d/dotoritools/DCT
rm -rf release-pkg
npx electron-builder --linux AppImage --x64 \
    -c.directories.output=release-pkg \
    -c.linux.artifactName="Dotori-Capture-linux.AppImage" \
    -c.linux.category="Utility" \
    -c.afterPack=/mnt/d/packing/wrap-no-sandbox.cjs

if [ -f "release-pkg/Dotori-Capture-linux.AppImage" ]; then
    chmod +x "release-pkg/Dotori-Capture-linux.AppImage"
    mkdir -p /mnt/d/Package/Dotori_Capture
    cp -f "release-pkg/Dotori-Capture-linux.AppImage" /mnt/d/Package/Dotori_Capture/Dotori-Capture-linux.AppImage
    echo "[SUCCESS] Copied Dotori-Capture-linux.AppImage to /mnt/d/Package/Dotori_Capture"
fi

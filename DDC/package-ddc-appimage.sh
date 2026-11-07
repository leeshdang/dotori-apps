#!/bin/bash
set -e

APP_DIR="/tmp/ddc_appimage/AppDir"
rm -rf /tmp/ddc_appimage
mkdir -p "$APP_DIR/usr/bin"

cp -r /mnt/d/dotoritools/DDC/src/DDC.Avalonia/publish_linux/* "$APP_DIR/usr/bin/"
chmod +x "$APP_DIR/usr/bin/DDC.Avalonia"

cp /mnt/d/dotoritools/DFE/build/icon.png "$APP_DIR/dotori-diskcheck.png"
cp /mnt/d/dotoritools/DFE/build/icon.png "$APP_DIR/.DirIcon"

cat << 'EOF' > "$APP_DIR/dotori-diskcheck.desktop"
[Desktop Entry]
Name=Dotori Disk Check
Exec=DDC.Avalonia
Icon=dotori-diskcheck
Type=Application
Categories=Utility;System;
Comment=Fast Disk Scanner and Treemap Visualizer
EOF

cat << 'EOF' > "$APP_DIR/AppRun"
#!/bin/sh
HERE="$(dirname "$(readlink -f "${0}")")"
exec "${HERE}/usr/bin/DDC.Avalonia" "$@"
EOF
chmod +x "$APP_DIR/AppRun"

ARCH=x86_64 /usr/local/bin/appimagetool --appimage-extract-and-run "$APP_DIR" /tmp/ddc_appimage/Dotori-DiskCheck-linux.AppImage
mkdir -p /mnt/d/Package/Dotori_Disk_Check
cp /tmp/ddc_appimage/Dotori-DiskCheck-linux.AppImage /mnt/d/Package/Dotori_Disk_Check/Dotori-DiskCheck-linux.AppImage
ls -lh /mnt/d/Package/Dotori_Disk_Check/

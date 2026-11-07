#!/bin/bash
set -e

APP_DIR="/tmp/dsa_appimage/AppDir"
rm -rf /tmp/dsa_appimage
mkdir -p "$APP_DIR/usr/bin"

cp -r /mnt/d/dotoritools/DSA/src/DSA.Avalonia/publish_linux/* "$APP_DIR/usr/bin/"
chmod +x "$APP_DIR/usr/bin/DSA.Avalonia"

cp /mnt/d/dotoritools/DFE/build/icon.png "$APP_DIR/dotori-searchall.png"
cp /mnt/d/dotoritools/DFE/build/icon.png "$APP_DIR/.DirIcon"

cat << 'EOF' > "$APP_DIR/dotori-searchall.desktop"
[Desktop Entry]
Name=Dotori Search All
Exec=DSA.Avalonia
Icon=dotori-searchall
Type=Application
Categories=Utility;System;
Comment=Ultra Fast File Search Tool
EOF

cat << 'EOF' > "$APP_DIR/AppRun"
#!/bin/sh
HERE="$(dirname "$(readlink -f "${0}")")"
exec "${HERE}/usr/bin/DSA.Avalonia" "$@"
EOF
chmod +x "$APP_DIR/AppRun"

ARCH=x86_64 /usr/local/bin/appimagetool --appimage-extract-and-run "$APP_DIR" /tmp/dsa_appimage/Dotori-SearchAll-linux.AppImage
mkdir -p /mnt/d/Package/Dotori_Search_All
cp /tmp/dsa_appimage/Dotori-SearchAll-linux.AppImage /mnt/d/Package/Dotori_Search_All/Dotori-SearchAll-linux.AppImage
ls -lh /mnt/d/Package/Dotori_Search_All/
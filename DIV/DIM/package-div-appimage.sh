#!/bin/bash
set -e

APP_DIR="/tmp/div_appimage/AppDir"
rm -rf /tmp/div_appimage
mkdir -p "$APP_DIR/usr/bin"

cp -r /mnt/d/dotoritools/DIV/DIM/DotoriView.Avalonia/publish_linux/* "$APP_DIR/usr/bin/"
chmod +x "$APP_DIR/usr/bin/DotoriView.Avalonia"

cp /mnt/d/dotoritools/DIV/DIM/DotoriView/Assets/AppIcon.png "$APP_DIR/dotori-imageviewer.png"
cp /mnt/d/dotoritools/DIV/DIM/DotoriView/Assets/AppIcon.png "$APP_DIR/.DirIcon"

cat << 'EOF' > "$APP_DIR/dotori-imageviewer.desktop"
[Desktop Entry]
Name=Dotori Image Viewer
Exec=DotoriView.Avalonia %F
Terminal=false
MimeType=image/png;image/jpeg;image/gif;image/bmp;image/webp;image/x-icon;image/vnd.microsoft.icon;image/x-ms-bmp;
StartupWMClass=DotoriView.Avalonia
Icon=dotori-imageviewer
Type=Application
Categories=Graphics;Viewer;
Comment=Ultra Fast Hardware-Accelerated Image Viewer
EOF

cat << 'EOF' > "$APP_DIR/AppRun"
#!/bin/sh
HERE="$(dirname "$(readlink -f "${0}")")"
exec "${HERE}/usr/bin/DotoriView.Avalonia" "$@"
EOF
chmod +x "$APP_DIR/AppRun"

ARCH=x86_64 /usr/local/bin/appimagetool --appimage-extract-and-run "$APP_DIR" /tmp/div_appimage/Dotori-ImageViewer-linux.AppImage
mkdir -p /mnt/d/Package/Dotori_ImageViewer
cp /tmp/div_appimage/Dotori-ImageViewer-linux.AppImage /mnt/d/Package/Dotori_ImageViewer/Dotori-ImageViewer-linux.AppImage
ls -lh /mnt/d/Package/Dotori_ImageViewer/
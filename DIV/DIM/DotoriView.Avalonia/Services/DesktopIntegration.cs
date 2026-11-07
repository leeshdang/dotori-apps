// Copyright 2026 Dotori Tools
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

using System;
using System.Diagnostics;
using System.IO;
using System.Text;

namespace DotoriView.Avalonia.Services;

/// <summary>
/// AppImage 로 실행될 때 사용자 메뉴(.desktop)와 아이콘, 이미지 MIME 연결을 자동 등록합니다.
/// 등록되면 파일 관리자의 "다른 앱으로 열기" 목록에 Dotori Image Viewer 가 나타납니다.
/// </summary>
public static class DesktopIntegration
{
    private const string MimeTypes =
        "image/png;image/jpeg;image/gif;image/bmp;image/webp;image/x-icon;image/vnd.microsoft.icon;image/x-ms-bmp;";

    public static void EnsureInstalled()
    {
        if (!OperatingSystem.IsLinux()) return;

        string? appImage = Environment.GetEnvironmentVariable("APPIMAGE");
        if (string.IsNullOrEmpty(appImage) || !File.Exists(appImage)) return;

        try
        {
            string home = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
            string dataHome = Environment.GetEnvironmentVariable("XDG_DATA_HOME") is { Length: > 0 } x
                ? x : Path.Combine(home, ".local", "share");

            string appsDir = Path.Combine(dataHome, "applications");
            string iconDir = Path.Combine(dataHome, "icons", "hicolor", "256x256", "apps");
            Directory.CreateDirectory(appsDir);
            Directory.CreateDirectory(iconDir);

            // 아이콘 복사 (AppImage 마운트 내부 -> 영구 위치)
            string? appDir = Environment.GetEnvironmentVariable("APPDIR");
            string iconDest = Path.Combine(iconDir, "dotori-imageviewer.png");
            if (!string.IsNullOrEmpty(appDir))
            {
                string iconSrc = Path.Combine(appDir, "dotori-imageviewer.png");
                if (File.Exists(iconSrc) && (!File.Exists(iconDest) || new FileInfo(iconSrc).Length != new FileInfo(iconDest).Length))
                    File.Copy(iconSrc, iconDest, true);
            }

            string exec = "\"" + appImage.Replace("\\", "\\\\").Replace("\"", "\\\"") + "\"";
            var sb = new StringBuilder();
            sb.AppendLine("[Desktop Entry]");
            sb.AppendLine("Type=Application");
            sb.AppendLine("Name=Dotori Image Viewer");
            sb.AppendLine("GenericName=Image Viewer");
            sb.AppendLine("Comment=Ultra Fast Image Viewer");
            sb.AppendLine($"Exec={exec} %F");
            sb.AppendLine("Icon=dotori-imageviewer");
            sb.AppendLine("Terminal=false");
            sb.AppendLine("Categories=Graphics;Viewer;");
            sb.AppendLine($"MimeType={MimeTypes}");
            sb.AppendLine("StartupWMClass=DotoriView.Avalonia");
            string desktop = sb.ToString();

            string desktopPath = Path.Combine(appsDir, "dotori-imageviewer.desktop");
            if (!File.Exists(desktopPath) || File.ReadAllText(desktopPath) != desktop)
            {
                File.WriteAllText(desktopPath, desktop);
                RunQuiet("update-desktop-database", appsDir);
                RunQuiet("gtk-update-icon-cache", "-f -t " + Path.Combine(dataHome, "icons", "hicolor"));
            }
        }
        catch
        {
            // 통합 실패는 앱 실행에 영향을 주지 않음
        }
    }

    private static void RunQuiet(string file, string args)
    {
        try
        {
            using var p = Process.Start(new ProcessStartInfo(file, args)
            {
                UseShellExecute = false,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                CreateNoWindow = true
            });
            p?.WaitForExit(3000);
        }
        catch { }
    }
}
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

using Avalonia;
using System;
using System.IO;
using System.Linq;
using DotoriView.Avalonia.Services;

namespace DotoriView.Avalonia;

sealed class Program
{
    [STAThread]
    public static void Main(string[] args)
    {
        if (args.Contains("--test-load"))
        {
            Console.WriteLine("[DotoriView Linux Image Decoder Verification Test]");
            string testImagePath = args.FirstOrDefault(a => a != "--test-load") ?? "/usr/share/pixmaps/debian-logo.png";
            Console.WriteLine($"Testing load image: {testImagePath}");

            var bmp = FastImageLoader.LoadImage(testImagePath);
            if (bmp != null)
            {
                Console.WriteLine($"[SUCCESS] Image loaded successfully!");
                Console.WriteLine($"Resolution: {bmp.PixelSize.Width} x {bmp.PixelSize.Height} px");
                Console.WriteLine($"DPI: {bmp.Dpi.X} x {bmp.Dpi.Y}");
            }
            else
            {
                Console.WriteLine($"[NOTICE] Image could not be loaded or file not found at: {testImagePath}");
            }
            return;
        }

        // AppImage 실행 시 메뉴/아이콘/이미지 연결 자동 등록 (다른 앱으로 열기 목록에 표시)
        DesktopIntegration.EnsureInstalled();

        BuildAvaloniaApp().StartWithClassicDesktopLifetime(args);
    }

    public static AppBuilder BuildAvaloniaApp()
        => AppBuilder.Configure<App>()
            .UsePlatformDetect()
            .WithInterFont()
            .LogToTrace();
}

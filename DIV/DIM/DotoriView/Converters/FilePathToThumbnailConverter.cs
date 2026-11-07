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
using System.Collections.Concurrent;
using System.Globalization;
using System.IO;
using System.Windows.Data;
using System.Windows.Media.Imaging;

namespace DotoriView.Converters;

/// <summary>
/// 파일 경로를 안전한 썸네일 비트맵으로 변환하는 컨버터.
/// WIC 미지원 포맷(SVG, 손상된 파일 등)에서 발생하는 모든 예외를 100% 흡수하여
/// XamlParseException 크래시를 원천 방지합니다.
/// </summary>
public class FilePathToThumbnailConverter : IValueConverter
{
    private static readonly ConcurrentDictionary<string, BitmapSource?> ThumbnailCache = new(StringComparer.OrdinalIgnoreCase);

    public object? Convert(object? value, Type targetType, object? parameter, CultureInfo culture)
    {
        if (value is not string filePath || string.IsNullOrEmpty(filePath))
            return null;

        if (ThumbnailCache.TryGetValue(filePath, out var cached))
            return cached;

        try
        {
            if (!File.Exists(filePath))
            {
                ThumbnailCache[filePath] = null;
                return null;
            }

            string ext = Path.GetExtension(filePath).ToLowerInvariant();
            // WPF 기본 BCL에서 지원하지 않는 포맷은 디코딩을 시도하지 않고 안전하게 건너뜀
            if (ext is ".svg" or ".avif" or ".crdownload" or ".part" or ".tmp")
            {
                ThumbnailCache[filePath] = null;
                return null;
            }

            // 파일 잠금 방지를 위해 메모리로 복사 후 안전하게 디코딩
            byte[] bytes;
            using (var fs = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite))
            using (var msTemp = new MemoryStream())
            {
                fs.CopyTo(msTemp);
                bytes = msTemp.ToArray();
            }

            if (bytes.Length == 0)
            {
                ThumbnailCache[filePath] = null;
                return null;
            }

            using var ms = new MemoryStream(bytes);
            var bmp = new BitmapImage();
            bmp.BeginInit();
            bmp.DecodePixelWidth = 96;
            bmp.CacheOption = BitmapCacheOption.OnLoad;
            bmp.CreateOptions = BitmapCreateOptions.IgnoreColorProfile;
            bmp.StreamSource = ms;
            bmp.EndInit();
            bmp.Freeze();

            // 최대 500개까지만 캐시하여 메모리 과다 사용 방지
            if (ThumbnailCache.Count > 500) ThumbnailCache.Clear();
            ThumbnailCache[filePath] = bmp;
            return bmp;
        }
        catch
        {
            // 디코딩 실패 시 null 반환 (크래시 절대 방지)
            ThumbnailCache[filePath] = null;
            return null;
        }
    }

    public object ConvertBack(object? value, Type targetType, object? parameter, CultureInfo culture)
    {
        throw excitingNotSupportedException();
        static NotSupportedException excitingNotSupportedException() => new();
    }
}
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
using System.IO;
using System.Windows.Media.Imaging;

namespace DotoriView.Services;

/// <summary>
/// 초고속 하드웨어 가속 이미지 로더:
/// File.ReadAllBytes와 MemoryStream을 사용하여 디스크 파일 잠금을 즉시 해제하고,
/// BitmapCacheOption.OnLoad를 통해 메모리에 즉시 완전 디코딩하여 검은 화면 없는 안정적인 GPU 렌더링을 보장합니다.
/// </summary>
public static class FastImageLoader
{
    public static BitmapSource? LoadHardwareOptimized(string filePath)
    {
        if (!File.Exists(filePath)) return null;

        try
        {
            // FileShare.ReadWrite 허용으로 탐색기, 썸네일 스트립 및 타 프로세스와의 잠금 충돌을 완전 방지
            byte[] fileBytes;
            using (var fs = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite))
            using (var msTemp = new MemoryStream())
            {
                fs.CopyTo(msTemp);
                fileBytes = msTemp.ToArray();
            }

            using var ms = new MemoryStream(fileBytes);
            var bitmap = new BitmapImage();
            bitmap.BeginInit();
            // OnLoad: 스트림 종료 전 비트맵 픽셀 전체를 메모리에 즉시 캐시
            bitmap.CacheOption = BitmapCacheOption.OnLoad;
            bitmap.CreateOptions = BitmapCreateOptions.IgnoreColorProfile;
            bitmap.StreamSource = ms;
            bitmap.EndInit();

            // UI 스레드 및 GPU 렌더 스레드 안전성을 위해 Freeze
            bitmap.Freeze();
            return bitmap;
        }
        catch
        {
            try
            {
                // WIC BitmapDecoder 폴백
                byte[] fileBytes;
                using (var fs = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite))
                using (var msTemp = new MemoryStream())
                {
                    fs.CopyTo(msTemp);
                    fileBytes = msTemp.ToArray();
                }

                using var ms = new MemoryStream(fileBytes);
                var decoder = BitmapDecoder.Create(
                    ms,
                    BitmapCreateOptions.None,
                    BitmapCacheOption.OnLoad
                );
                var frame = decoder.Frames[0];
                frame.Freeze();
                return frame;
            }
            catch
            {
                return null;
            }
        }
    }
}
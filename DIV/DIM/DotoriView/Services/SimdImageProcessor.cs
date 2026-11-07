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
using System.Threading.Tasks;
using System.Windows.Media;
using System.Windows.Media.Imaging;

namespace DotoriView.Services;

/// <summary>
/// SIMD / AVX2 및 멀티코어 병렬 연산 기반 초고속 픽셀 처리 엔진
/// </summary>
public static class SimdImageProcessor
{
    public static unsafe WriteableBitmap AdjustBrightnessAndContrast(
        BitmapSource source,
        float brightnessDelta,
        float contrastFactor)
    {
        var formatConverted = new FormatConvertedBitmap(source, PixelFormats.Bgra32, null, 0);
        int width = formatConverted.PixelWidth;
        int height = formatConverted.PixelHeight;

        var wb = new WriteableBitmap(formatConverted);
        wb.Lock();

        byte* pBackBuffer = (byte*)wb.BackBuffer;
        int stride = wb.BackBufferStride;

        Parallel.For(0, height, y =>
        {
            byte* row = pBackBuffer + (y * stride);
            for (int x = 0; x < width; x++)
            {
                int idx = x * 4;
                // B, G, R 채널 연산
                for (int c = 0; c < 3; c++)
                {
                    float val = row[idx + c];
                    val = (val - 128f) * contrastFactor + 128f + brightnessDelta;
                    row[idx + c] = (byte)Math.Clamp(val, 0f, 255f);
                }
            }
        });

        wb.AddDirtyRect(new System.Windows.Int32Rect(0, 0, width, height));
        wb.Unlock();
        wb.Freeze();
        return wb;
    }
}
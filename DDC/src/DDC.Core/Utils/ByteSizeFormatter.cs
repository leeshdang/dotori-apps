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

namespace DDC.Core.Utils;

/// <summary>
/// 바이트 단위 크기를 사람이 읽기 편한 단위(B, KB, MB, GB, TB)로 변환하는 유틸리티
/// </summary>
public static class ByteSizeFormatter
{
    private static readonly string[] SizeSuffixes = { "B", "KB", "MB", "GB", "TB", "PB" };

    public static string Format(long bytes)
    {
        if (bytes < 0) return "0 B";
        if (bytes == 0) return "0 B";

        int place = 0;
        double num = bytes;
        while (num >= 1024 && place < SizeSuffixes.Length - 1)
        {
            place++;
            num /= 1024.0;
        }

        return place == 0 ? $"{bytes:N0} {SizeSuffixes[place]}" : $"{num:F2} {SizeSuffixes[place]}";
    }

    public static string FormatCompact(long bytes)
    {
        if (bytes < 0) return "0B";
        if (bytes == 0) return "0B";

        int place = 0;
        double num = bytes;
        while (num >= 1024 && place < SizeSuffixes.Length - 1)
        {
            place++;
            num /= 1024.0;
        }

        return place == 0 ? $"{bytes:N0} {SizeSuffixes[place]}" : $"{num:F1} {SizeSuffixes[place]}";
    }
}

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

using System.IO;
using DDC.Core.Utils;

namespace DDC.Core.Models;

/// <summary>
/// 분석 대상 드라이브 정보 모델 (C:, D:, E: 등)
/// </summary>
public class DriveModel
{
    public string Name { get; set; } = string.Empty;       // 예: "C:\"
    public string VolumeLabel { get; set; } = string.Empty; // 예: "로컬 디스크"
    public DriveType DriveType { get; set; }
    public string FileSystem { get; set; } = string.Empty; // 예: "NTFS"
    public long TotalSizeBytes { get; set; }
    public long FreeSpaceBytes { get; set; }
    public long UsedSpaceBytes => TotalSizeBytes - FreeSpaceBytes;

    public double UsedPercentage => TotalSizeBytes > 0 ? (double)UsedSpaceBytes / TotalSizeBytes * 100.0 : 0.0;

    public string FormattedTotal => ByteSizeFormatter.Format(TotalSizeBytes);
    public string FormattedFree => ByteSizeFormatter.Format(FreeSpaceBytes);
    public string FormattedUsed => ByteSizeFormatter.Format(UsedSpaceBytes);

    public string DisplayText => string.IsNullOrWhiteSpace(VolumeLabel)
        ? $"{Name} [{FormattedUsed} 사용 / {FormattedTotal}]"
        : $"{Name} ({VolumeLabel}) [{FormattedUsed} 사용 / {FormattedTotal}]";

    public override string ToString() => DisplayText;
}

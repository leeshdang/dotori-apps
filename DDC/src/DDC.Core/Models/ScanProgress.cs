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
using DDC.Core.Utils;

namespace DDC.Core.Models;

/// <summary>
/// 스캔 진행 상태 보고 모델
/// </summary>
public class ScanProgress
{
    public long ScannedFiles { get; set; }
    public long ScannedFolders { get; set; }
    public long ScannedBytes { get; set; }
    public string CurrentDirectory { get; set; } = string.Empty;
    public TimeSpan Elapsed { get; set; }
    public double FilesPerSecond => Elapsed.TotalSeconds > 0 ? ScannedFiles / Elapsed.TotalSeconds : 0;

    public string FormattedScannedBytes => ByteSizeFormatter.Format(ScannedBytes);
    public string FormattedFilesPerSecond => $"{FilesPerSecond:N0} 파일/초";
}

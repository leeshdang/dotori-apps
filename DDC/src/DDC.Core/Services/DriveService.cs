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
using System.Collections.Generic;
using System.IO;
using DDC.Core.Models;

namespace DDC.Core.Services;

/// <summary>
/// 시스템의 사용 가능한 디스크 드라이브를 감지하고 정보를 반환하는 서비스 구현체
/// </summary>
public class DriveService : IDriveService
{
    public IReadOnlyList<DriveModel> GetAvailableDrives()
    {
        var result = new List<DriveModel>();
        DriveInfo[] allDrives;

        try
        {
            allDrives = DriveInfo.GetDrives();
        }
        catch
        {
            return result;
        }

        foreach (var drive in allDrives)
        {
            try
            {
                if (!drive.IsReady)
                    continue;

                if (!OperatingSystem.IsWindows())
                {
                    if (drive.DriveFormat.Equals("squashfs", StringComparison.OrdinalIgnoreCase) ||
                        drive.Name.StartsWith("/snap", StringComparison.OrdinalIgnoreCase) ||
                        drive.TotalSize == 0)
                    {
                        continue;
                    }
                }

                string label = drive.VolumeLabel;
                if (string.IsNullOrWhiteSpace(label))
                {
                    label = drive.Name;
                }

                result.Add(new DriveModel
                {
                    Name = drive.Name,
                    VolumeLabel = label,
                    DriveType = drive.DriveType,
                    FileSystem = drive.DriveFormat,
                    TotalSizeBytes = drive.TotalSize,
                    FreeSpaceBytes = drive.TotalFreeSpace
                });
            }
            catch
            {
                // 드라이브 접근 오류 무시
            }
        }

        return result;
    }
}

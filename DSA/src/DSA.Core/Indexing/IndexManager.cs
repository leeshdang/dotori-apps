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
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using DSA.Core.Models;

namespace DSA.Core.Indexing
{
    public class IndexManager
    {
        private readonly NtfsUsnIndexer _usnIndexer = new();
        private readonly FallbackTraverseIndexer _fallbackIndexer = new();
        private List<FileItem> _indexedFiles = new();
        private readonly object _lock = new();

        public event EventHandler<IndexStatusEventArgs>? StatusChanged;

        public IReadOnlyList<FileItem> GetIndexedFiles()
        {
            lock (_lock)
            {
                return _indexedFiles.ToArray();
            }
        }

        public async Task<int> BuildIndexAsync(AppSettings settings, CancellationToken cancellationToken = default)
        {
            return await Task.Run(() =>
            {
                var drives = GetTargetDrives(settings);
                var allFiles = new List<FileItem>(1000000);

                OnStatusChanged(new IndexStatusEventArgs
                {
                    State = IndexProgressState.Indexing,
                    Message = "?몃뜳???쒖옉...",
                    TotalFilesIndexed = 0
                });

                foreach (var drive in drives)
                {
                    if (cancellationToken.IsCancellationRequested) break;

                    OnStatusChanged(new IndexStatusEventArgs
                    {
                        State = IndexProgressState.Indexing,
                        CurrentDrive = drive.Name,
                        Message = $"{drive.Name} ?쒕씪?대툕 ?ㅼ틪 以?..",
                        TotalFilesIndexed = allFiles.Count
                    });

                    bool indexedViaUsn = false;
                    List<FileItem> driveFiles = new();

                    // 1. NTFS 蹂쇰ⅷ?몄? ?뺤씤 ??USN ????쒕룄
                    if (drive.DriveFormat.Equals("NTFS", StringComparison.OrdinalIgnoreCase))
                    {
                        indexedViaUsn = _usnIndexer.TryIndexDrive(drive.Name, settings.ExcludedFolders, out driveFiles);
                    }

                    // 2. USN ?ㅽ뙣 ??硫?곗뒪?덈뱶 ?щ·???대갚
                    if (!indexedViaUsn)
                    {
                        OnStatusChanged(new IndexStatusEventArgs
                        {
                            State = IndexProgressState.Indexing,
                            CurrentDrive = drive.Name,
                            Message = $"{drive.Name} 諛깃렇?쇱슫???먯깋 紐⑤뱶濡??ㅼ틪 以?..",
                            TotalFilesIndexed = allFiles.Count
                        });

                        driveFiles = _fallbackIndexer.IndexDrive(drive.RootDirectory.FullName, settings.ExcludedFolders, cancellationToken);
                    }

                    allFiles.AddRange(driveFiles);

                    OnStatusChanged(new IndexStatusEventArgs
                    {
                        State = IndexProgressState.Indexing,
                        CurrentDrive = drive.Name,
                        Message = $"{drive.Name} ?ㅼ틪 ?꾨즺 ({driveFiles.Count:N0} ??ぉ)",
                        TotalFilesIndexed = allFiles.Count
                    });
                }

                lock (_lock)
                {
                    _indexedFiles = allFiles;
                }

                OnStatusChanged(new IndexStatusEventArgs
                {
                    State = IndexProgressState.Completed,
                    Message = $"?몃뜳???꾨즺 (珥?{allFiles.Count:N0} ??ぉ)",
                    TotalFilesIndexed = allFiles.Count
                });

                return allFiles.Count;
            }, cancellationToken);
        }

                        private DriveInfo[] GetTargetDrives(AppSettings settings)
        {
            var allDrives = DriveInfo.GetDrives()
                .Where(d => d.IsReady && (d.DriveType == DriveType.Fixed || d.DriveType == DriveType.Removable))
                .Where(d => {
                    if (!OperatingSystem.IsWindows())
                    {
                        if (d.DriveFormat.Equals("squashfs", StringComparison.OrdinalIgnoreCase) ||
                            d.Name.StartsWith("/snap", StringComparison.OrdinalIgnoreCase) ||
                            d.Name.StartsWith("/proc", StringComparison.OrdinalIgnoreCase) ||
                            d.Name.StartsWith("/sys", StringComparison.OrdinalIgnoreCase) ||
                            d.Name.StartsWith("/dev", StringComparison.OrdinalIgnoreCase) ||
                            d.Name.StartsWith("/run", StringComparison.OrdinalIgnoreCase) ||
                            d.TotalSize == 0)
                            return false;
                    }
                    return true;
                })
                .ToList();

            if (settings.TargetDrives != null && settings.TargetDrives.Count > 0)
            {
                var filtered = allDrives.Where(d => settings.TargetDrives.Any(t =>
                    string.Equals(t.TrimEnd('\\', '/'), d.Name.TrimEnd('\\', '/'), StringComparison.OrdinalIgnoreCase))).ToArray();

                if (filtered.Length > 0) return filtered;
            }

            return allDrives.ToArray();
        }

        private void OnStatusChanged(IndexStatusEventArgs e)
        {
            StatusChanged?.Invoke(this, e);
        }
    }
}



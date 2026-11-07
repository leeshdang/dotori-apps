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
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using DDC.Core.Models;
using DDC.Core.Native;

namespace DDC.Core.Services;

/// <summary>
/// 초고속 디스크 스캐너 구현체
/// - Windows: Win32 FindFirstFileExW 기반 초고속 파일 검색 (Large Fetch + FindExInfoBasic)
/// - Linux/macOS: POSIX 고속 디렉터리 순회 및 심볼릭 링크 순환 참조 방지
/// - 260자 경로 제한 우회 (Extended Path)
/// - 상향식(Bottom-Up) 크기 및 개수 누적 집계
/// </summary>
public class FastDiskScanner : IDiskScanner
{
    public async Task<DiskItem> ScanAsync(string rootPath, IProgress<ScanProgress>? progress = null, CancellationToken cancellationToken = default)
    {
        return await Task.Run(() => PerformScan(rootPath, progress, cancellationToken), cancellationToken);
    }

    private DiskItem PerformScan(string rootPath, IProgress<ScanProgress>? progress, CancellationToken cancellationToken)
    {
        var cleanRootPath = NormalizePath(rootPath);
        var rootNode = new DiskItem
        {
            Name = Path.GetFileName(cleanRootPath.TrimEnd('/', '\\')),
            FullPath = cleanRootPath,
            IsDirectory = true,
            LastModified = DateTime.Now
        };

        if (string.IsNullOrEmpty(rootNode.Name))
        {
            rootNode.Name = cleanRootPath;
        }

        var progressReport = new ScanProgress();
        var stopwatch = Stopwatch.StartNew();
        long lastReportTicks = 0;
        const long reportIntervalTicks = TimeSpan.TicksPerMillisecond * 100; // 100ms마다 UI 보고

        var dirQueue = new Queue<DiskItem>();
        var allDirectories = new List<DiskItem>(capacity: 8192);

        dirQueue.Enqueue(rootNode);
        allDirectories.Add(rootNode);

        while (dirQueue.Count > 0)
        {
            cancellationToken.ThrowIfCancellationRequested();

            var currentDir = dirQueue.Dequeue();
            progressReport.CurrentDirectory = currentDir.FullPath;

            ScanDirectoryEntries(currentDir, dirQueue, allDirectories, ref progressReport);

            long currentTicks = stopwatch.ElapsedTicks;
            if (currentTicks - lastReportTicks > reportIntervalTicks)
            {
                lastReportTicks = currentTicks;
                progressReport.Elapsed = stopwatch.Elapsed;
                progress?.Report(new ScanProgress
                {
                    ScannedFiles = progressReport.ScannedFiles,
                    ScannedFolders = progressReport.ScannedFolders,
                    ScannedBytes = progressReport.ScannedBytes,
                    CurrentDirectory = progressReport.CurrentDirectory,
                    Elapsed = progressReport.Elapsed
                });
            }
        }

        AggregateDirectoryMetrics(allDirectories, rootNode);

        stopwatch.Stop();
        progressReport.Elapsed = stopwatch.Elapsed;
        progress?.Report(progressReport);

        return rootNode;
    }

    private void ScanDirectoryEntries(
        DiskItem currentDir,
        Queue<DiskItem> dirQueue,
        List<DiskItem> allDirectories,
        ref ScanProgress progressReport)
    {
        if (OperatingSystem.IsWindows())
        {
            ScanDirectoryEntriesWin32(currentDir, dirQueue, allDirectories, ref progressReport);
        }
        else
        {
            ScanDirectoryEntriesPosix(currentDir, dirQueue, allDirectories, ref progressReport);
        }
    }

    private void ScanDirectoryEntriesWin32(
        DiskItem currentDir,
        Queue<DiskItem> dirQueue,
        List<DiskItem> allDirectories,
        ref ScanProgress progressReport)
    {
        string searchPath = PrepareSearchPattern(currentDir.FullPath);

        nint hFind = Win32Api.FindFirstFileExW(
            searchPath,
            Win32Api.FINDEX_INFO_LEVELS.FindExInfoBasic,
            out Win32Api.WIN32_FIND_DATAW findData,
            Win32Api.FINDEX_SEARCH_OPS.FindExSearchNameMatch,
            nint.Zero,
            Win32Api.FIND_FIRST_EX_LARGE_FETCH);

        if (hFind == Win32Api.INVALID_HANDLE_VALUE)
        {
            return;
        }

        try
        {
            do
            {
                string fileName = findData.cFileName;

                if (fileName == "." || fileName == "..")
                    continue;

                if (findData.IsReparsePoint)
                    continue;

                string fullPath = CombinePath(currentDir.FullPath, fileName);

                if (findData.IsDirectory)
                {
                    var subDir = new DiskItem
                    {
                        Name = fileName,
                        FullPath = fullPath,
                        IsDirectory = true,
                        LastModified = findData.LastWriteTimeUtc.ToLocalTime(),
                        Parent = currentDir
                    };

                    currentDir.Children.Add(subDir);
                    dirQueue.Enqueue(subDir);
                    allDirectories.Add(subDir);

                    progressReport.ScannedFolders++;
                }
                else
                {
                    long fileSize = findData.FileSize;
                    string ext = Path.GetExtension(fileName).ToLowerInvariant();

                    var fileItem = new DiskItem
                    {
                        Name = fileName,
                        FullPath = fullPath,
                        SizeBytes = fileSize,
                        FileCount = 1,
                        FolderCount = 0,
                        IsDirectory = false,
                        Extension = ext,
                        LastModified = findData.LastWriteTimeUtc.ToLocalTime(),
                        Parent = currentDir
                    };

                    currentDir.Children.Add(fileItem);
                    currentDir.SizeBytes += fileSize;
                    currentDir.FileCount++;

                    progressReport.ScannedFiles++;
                    progressReport.ScannedBytes += fileSize;
                }

            } while (Win32Api.FindNextFileW(hFind, out findData));
        }
        finally
        {
            Win32Api.FindClose(hFind);
        }
    }

    private void ScanDirectoryEntriesPosix(
        DiskItem currentDir,
        Queue<DiskItem> dirQueue,
        List<DiskItem> allDirectories,
        ref ScanProgress progressReport)
    {
        try
        {
            var dirInfo = new DirectoryInfo(currentDir.FullPath);
            if (!dirInfo.Exists) return;

            foreach (var fsi in dirInfo.EnumerateFileSystemInfos())
            {
                // 심볼릭 링크 순환 방지
                if (fsi.Attributes.HasFlag(FileAttributes.ReparsePoint))
                    continue;

                string fullPath = fsi.FullName;
                string fileName = fsi.Name;

                if (fsi is DirectoryInfo subDirInfo)
                {
                    var subDir = new DiskItem
                    {
                        Name = fileName,
                        FullPath = fullPath,
                        IsDirectory = true,
                        LastModified = subDirInfo.LastWriteTime,
                        Parent = currentDir
                    };

                    currentDir.Children.Add(subDir);
                    dirQueue.Enqueue(subDir);
                    allDirectories.Add(subDir);

                    progressReport.ScannedFolders++;
                }
                else if (fsi is FileInfo fileInfo)
                {
                    long fileSize = fileInfo.Length;
                    string ext = fileInfo.Extension.ToLowerInvariant();

                    var fileItem = new DiskItem
                    {
                        Name = fileName,
                        FullPath = fullPath,
                        SizeBytes = fileSize,
                        FileCount = 1,
                        FolderCount = 0,
                        IsDirectory = false,
                        Extension = ext,
                        LastModified = fileInfo.LastWriteTime,
                        Parent = currentDir
                    };

                    currentDir.Children.Add(fileItem);
                    currentDir.SizeBytes += fileSize;
                    currentDir.FileCount++;

                    progressReport.ScannedFiles++;
                    progressReport.ScannedBytes += fileSize;
                }
            }
        }
        catch (UnauthorizedAccessException)
        {
            // 권한 없는 폴더 건너뜀
        }
        catch (Exception)
        {
            // I/O 에러 건너뜀
        }
    }

    private void AggregateDirectoryMetrics(List<DiskItem> allDirectories, DiskItem rootNode)
    {
        for (int i = allDirectories.Count - 1; i >= 0; i--)
        {
            var dir = allDirectories[i];
            int subFolderCount = 0;

            foreach (var child in dir.Children)
            {
                if (child.IsDirectory)
                {
                    dir.SizeBytes += child.SizeBytes;
                    dir.FileCount += child.FileCount;
                    dir.FolderCount += child.FolderCount + 1;
                    subFolderCount++;
                }
            }

            dir.Children.Sort((a, b) => b.SizeBytes.CompareTo(a.SizeBytes));
        }

        long rootTotalBytes = rootNode.SizeBytes > 0 ? rootNode.SizeBytes : 1;
        CalculatePercentages(rootNode, rootTotalBytes);
    }

    private void CalculatePercentages(DiskItem node, long rootTotalBytes)
    {
        node.PercentageOfRoot = Math.Round((double)node.SizeBytes / rootTotalBytes * 100.0, 2);

        long parentTotalBytes = (node.Parent?.SizeBytes > 0) ? node.Parent.SizeBytes : rootTotalBytes;
        node.PercentageOfParent = Math.Round((double)node.SizeBytes / parentTotalBytes * 100.0, 2);

        foreach (var child in node.Children)
        {
            CalculatePercentages(child, rootTotalBytes);
        }
    }

    public IReadOnlyList<DiskItem> GetTopFolders(DiskItem root, int count = 20)
    {
        var result = new List<DiskItem>();
        CollectFolders(root, result);

        return result
            .Where(f => f != root)
            .OrderByDescending(f => f.SizeBytes)
            .Take(count)
            .ToList();
    }

    public IReadOnlyList<DiskItem> GetTopFiles(DiskItem root, int count = 20)
    {
        var result = new List<DiskItem>();
        CollectFiles(root, result);

        return result
            .OrderByDescending(f => f.SizeBytes)
            .Take(count)
            .ToList();
    }

    private void CollectFolders(DiskItem current, List<DiskItem> result)
    {
        if (current.IsDirectory)
        {
            result.Add(current);
            foreach (var child in current.Children)
            {
                if (child.IsDirectory)
                {
                    CollectFolders(child, result);
                }
            }
        }
    }

    private void CollectFiles(DiskItem current, List<DiskItem> result)
    {
        if (current.IsDirectory)
        {
            foreach (var child in current.Children)
            {
                CollectFiles(child, result);
            }
        }
        else
        {
            result.Add(current);
        }
    }

    private static string NormalizePath(string path)
    {
        var trimmed = path.Trim();
        if (OperatingSystem.IsWindows())
        {
            if (trimmed.EndsWith(':'))
            {
                trimmed += "\\";
            }
        }
        else
        {
            if (string.IsNullOrEmpty(trimmed))
            {
                trimmed = "/";
            }
        }
        return trimmed;
    }

    private static string PrepareSearchPattern(string dirPath)
    {
        string formatted = dirPath;
        if (!formatted.StartsWith(@"\\?\") && !formatted.StartsWith(@"\\.\"))
        {
            formatted = @"\\?\" + formatted;
        }

        if (!formatted.EndsWith('\\'))
        {
            formatted += "\\*";
        }
        else
        {
            formatted += "*";
        }

        return formatted;
    }

    private static string CombinePath(string dir, string file)
    {
        if (OperatingSystem.IsWindows())
        {
            if (dir.EndsWith('\\'))
                return dir + file;
            return dir + "\\" + file;
        }
        else
        {
            return Path.Combine(dir, file);
        }
    }
}

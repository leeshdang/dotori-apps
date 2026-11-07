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
using System.Collections.Generic;
using System.IO;
using System.Threading;
using System.Threading.Tasks;
using DSA.Core.Models;

namespace DSA.Core.Indexing
{
    public class FallbackTraverseIndexer
    {
        public List<FileItem> IndexDrive(string rootPath, List<string> excludedFolders, CancellationToken cancellationToken = default)
        {
            var resultList = new ConcurrentBag<FileItem>();
            var dirQueue = new ConcurrentQueue<string>();
            dirQueue.Enqueue(rootPath);

            var excludedSet = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            if (excludedFolders != null)
            {
                foreach (var folder in excludedFolders)
                {
                    excludedSet.Add(folder.Trim().TrimEnd('\\'));
                }
            }

            int workerCount = Math.Clamp(Environment.ProcessorCount, 2, 8);
            var tasks = new Task[workerCount];
            var activeWorkers = 0;

            for (int i = 0; i < workerCount; i++)
            {
                tasks[i] = Task.Run(() =>
                {
                    while (!cancellationToken.IsCancellationRequested)
                    {
                        if (dirQueue.TryDequeue(out var currentDir))
                        {
                            Interlocked.Increment(ref activeWorkers);
                            try
                            {
                                ProcessDirectory(currentDir, dirQueue, resultList, excludedSet, cancellationToken);
                            }
                            catch
                            {
                                // 접근 거부(Access Denied) 및 시스템 폴더 예외 무시
                            }
                            finally
                            {
                                Interlocked.Decrement(ref activeWorkers);
                            }
                        }
                        else
                        {
                            // 큐가 비어있지만 다른 작업자가 새 디렉토리를 enqueue 중일 수 있음
                            if (Volatile.Read(ref activeWorkers) == 0 && dirQueue.IsEmpty)
                            {
                                break;
                            }
                            Thread.Sleep(5);
                        }
                    }
                }, cancellationToken);
            }

            Task.WaitAll(tasks);

            return new List<FileItem>(resultList);
        }

        private void ProcessDirectory(
            string dirPath,
            ConcurrentQueue<string> dirQueue,
            ConcurrentBag<FileItem> results,
            HashSet<string> excludedSet,
            CancellationToken ct)
        {
            var dirInfo = new DirectoryInfo(dirPath);
            if (!dirInfo.Exists) return;

            // 하위 디렉토리 및 파일 열거
            IEnumerable<FileSystemInfo> entries;
            try
            {
                var options = new EnumerationOptions
                {
                    IgnoreInaccessible = true,
                    AttributesToSkip = FileAttributes.ReparsePoint, // 심볼릭 링크 순환 방지
                    RecurseSubdirectories = false
                };
                entries = dirInfo.EnumerateFileSystemInfos("*", options);
            }
            catch
            {
                return;
            }

            foreach (var entry in entries)
            {
                if (ct.IsCancellationRequested) return;

                bool isExcluded = false;
                foreach (var ex in excludedSet)
                {
                    if (entry.Name.Equals(ex, StringComparison.OrdinalIgnoreCase) ||
                        entry.FullName.Contains(ex, StringComparison.OrdinalIgnoreCase))
                    {
                        isExcluded = true;
                        break;
                    }
                }
                if (isExcluded) continue;

                if (entry is DirectoryInfo subDir)
                {
                    results.Add(new FileItem
                    {
                        Name = subDir.Name,
                        Path = dirPath,
                        Size = 0,
                        LastModified = subDir.LastWriteTime,
                        IsDirectory = true,
                        Extension = string.Empty
                    });

                    dirQueue.Enqueue(subDir.FullName);
                }
                else if (entry is FileInfo file)
                {
                    results.Add(new FileItem
                    {
                        Name = file.Name,
                        Path = dirPath,
                        Size = file.Length,
                        LastModified = file.LastWriteTime,
                        IsDirectory = false,
                        Extension = file.Extension
                    });
                }
            }
        }
    }
}

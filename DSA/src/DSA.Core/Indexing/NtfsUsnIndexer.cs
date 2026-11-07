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
using System.Runtime.InteropServices;
using DSA.Core.Models;
using DSA.Core.Native;
using Microsoft.Win32.SafeHandles;

namespace DSA.Core.Indexing
{
    public class NtfsUsnIndexer
    {
        private const ulong FRN_MASK = 0x0000FFFFFFFFFFFFUL;
        private const int BUFFER_SIZE = 1024 * 1024; // 1MB 踰꾪띁

        private class DirectoryEntry
        {
            public ulong ParentFrn;
            public string Name = string.Empty;
            public string FullPath = string.Empty;
        }

        private struct RawFileEntry
        {
            public ulong ParentFrn;
            public string Name;
            public DateTime LastModified;
            public bool IsDirectory;
        }

        public bool TryIndexDrive(string driveLetter, List<string> excludedFolders, out List<FileItem> resultList)
        {
            if (!OperatingSystem.IsWindows())
            {
                resultList = new List<FileItem>();
                return false;
            }
            resultList = new List<FileItem>();
            driveLetter = driveLetter.TrimEnd('\\').ToUpper();
            if (driveLetter.Length == 1) driveLetter += ":";

            string volumePath = @"\\.\" + driveLetter;

            using SafeFileHandle volumeHandle = Win32Api.CreateFile(
                volumePath,
                Win32Api.GENERIC_READ,
                Win32Api.FILE_SHARE_READ | Win32Api.FILE_SHARE_WRITE,
                IntPtr.Zero,
                Win32Api.OPEN_EXISTING,
                0,
                IntPtr.Zero
            );

            if (volumeHandle.IsInvalid)
            {
                // 沅뚰븳 遺議??먮뒗 蹂쇰ⅷ ?닿린 ?ㅽ뙣
                return false;
            }

            IntPtr usnJournalDataBuffer = Marshal.AllocHGlobal(Marshal.SizeOf<Win32Api.USN_JOURNAL_DATA_V0>());
            IntPtr mftEnumDataBuffer = Marshal.AllocHGlobal(Marshal.SizeOf<Win32Api.MFT_ENUM_DATA_V0>());
            IntPtr outBuffer = Marshal.AllocHGlobal(BUFFER_SIZE);

            try
            {
                // 1. USN ???荑쇰━
                bool success = Win32Api.DeviceIoControl(
                    volumeHandle,
                    Win32Api.FSCTL_QUERY_USN_JOURNAL,
                    IntPtr.Zero,
                    0,
                    usnJournalDataBuffer,
                    Marshal.SizeOf<Win32Api.USN_JOURNAL_DATA_V0>(),
                    out int bytesReturned,
                    IntPtr.Zero
                );

                if (!success)
                {
                    return false;
                }

                var usnJournal = Marshal.PtrToStructure<Win32Api.USN_JOURNAL_DATA_V0>(usnJournalDataBuffer);

                var mftEnumData = new Win32Api.MFT_ENUM_DATA_V0
                {
                    StartFileReferenceNumber = 0,
                    LowUsn = 0,
                    HighUsn = usnJournal.NextUsn
                };

                Marshal.StructureToPtr(mftEnumData, mftEnumDataBuffer, true);

                var directories = new Dictionary<ulong, DirectoryEntry>(100000);
                var rawFiles = new List<RawFileEntry>(1000000);

                // 猷⑦듃 ?붾젆?좊━ 珥덇린??(C:\)
                // NTFS?먯꽌 蹂쇰ⅷ 猷⑦듃 ?붾젆?좊━ FRN? 蹂댄넻 5 (MFT 5踰??덉퐫??
                ulong rootFrn = 5;

                while (Win32Api.DeviceIoControl(
                    volumeHandle,
                    Win32Api.FSCTL_ENUM_USN_DATA,
                    mftEnumDataBuffer,
                    Marshal.SizeOf<Win32Api.MFT_ENUM_DATA_V0>(),
                    outBuffer,
                    BUFFER_SIZE,
                    out bytesReturned,
                    IntPtr.Zero))
                {
                    if (bytesReturned <= sizeof(ulong)) break;

                    // 泥?8諛붿씠?몃뒗 ?ㅼ쓬 USN 踰덊샇
                    long nextUsn = Marshal.ReadInt64(outBuffer);
                    IntPtr recordPtr = IntPtr.Add(outBuffer, sizeof(ulong));
                    int remainingBytes = bytesReturned - sizeof(ulong);

                    while (remainingBytes >= Marshal.SizeOf<Win32Api.USN_RECORD_V2>())
                    {
                        var record = Marshal.PtrToStructure<Win32Api.USN_RECORD_V2>(recordPtr);
                        if (record.RecordLength == 0) break;

                        if (record.FileNameLength > 0 && record.FileNameOffset > 0)
                        {
                            IntPtr namePtr = IntPtr.Add(recordPtr, record.FileNameOffset);
                            string name = Marshal.PtrToStringUni(namePtr, record.FileNameLength / 2);

                            ulong frn = record.FileReferenceNumber & FRN_MASK;
                            ulong parentFrn = record.ParentFileReferenceNumber & FRN_MASK;
                            bool isDir = (record.FileAttributes & Win32Api.FILE_ATTRIBUTE_DIRECTORY) != 0;
                            DateTime lastMod = DateTime.FromFileTimeUtc(record.TimeStamp).ToLocalTime();

                            if (isDir)
                            {
                                directories[frn] = new DirectoryEntry
                                {
                                    ParentFrn = parentFrn,
                                    Name = name
                                };
                            }

                            rawFiles.Add(new RawFileEntry
                            {
                                ParentFrn = parentFrn,
                                Name = name,
                                LastModified = lastMod,
                                IsDirectory = isDir
                            });
                        }

                        recordPtr = IntPtr.Add(recordPtr, (int)record.RecordLength);
                        remainingBytes -= (int)record.RecordLength;
                    }

                    // ?ㅼ쓬 泥?겕瑜??꾪빐 StartFileReferenceNumber瑜?nextUsn?쇰줈 媛깆떊
                    Marshal.WriteInt64(mftEnumDataBuffer, sizeof(ulong) * 0, nextUsn);
                }

                // 2. ?붾젆?좊━ ?꾩껜 寃쎈줈 鍮뚮뱶 (硫붾え?댁젣?댁뀡 / 寃쎈줈 蹂듭썝)
                string rootPrefix = driveLetter + "\\";
                string ResolveDirectoryPath(ulong frn)
                {
                    if (frn == rootFrn || frn == 0) return rootPrefix;
                    if (!directories.TryGetValue(frn, out var dir)) return rootPrefix;
                    if (!string.IsNullOrEmpty(dir.FullPath)) return dir.FullPath;

                    // ?쒗솚 李몄“ 諛⑹?
                    if (dir.ParentFrn == frn)
                    {
                        dir.FullPath = Path.Combine(rootPrefix, dir.Name);
                        return dir.FullPath;
                    }

                    string parentPath = ResolveDirectoryPath(dir.ParentFrn);
                    dir.FullPath = Path.Combine(parentPath, dir.Name);
                    return dir.FullPath;
                }

                foreach (var kv in directories)
                {
                    ResolveDirectoryPath(kv.Key);
                }

                var excludedSet = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                if (excludedFolders != null)
                {
                    foreach (var ef in excludedFolders) excludedSet.Add(ef);
                }

                foreach (var raw in rawFiles)
                {
                    string dirPath = ResolveDirectoryPath(raw.ParentFrn);

                    bool isExcluded = false;
                    foreach (var ef in excludedSet)
                    {
                        if (dirPath.Contains(ef, StringComparison.OrdinalIgnoreCase) ||
                            raw.Name.Equals(ef, StringComparison.OrdinalIgnoreCase))
                        {
                            isExcluded = true;
                            break;
                        }
                    }
                    if (isExcluded) continue;

                    string ext = raw.IsDirectory ? string.Empty : Path.GetExtension(raw.Name);

                    resultList.Add(new FileItem
                    {
                        Name = raw.Name,
                        Path = dirPath,
                        Size = 0, // USN_RECORD_V2???ш린瑜?吏곸젒 ?댁? ?딆쓬 (?ㅼ젣 ?ш린??MFT ?먮뒗 ?뚯씪 ?묎렐??吏??議고쉶)
                        LastModified = raw.LastModified,
                        IsDirectory = raw.IsDirectory,
                        Extension = ext
                    });
                }

                return true;
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"USN indexing failed on {driveLetter}: {ex.Message}");
                return false;
            }
            finally
            {
                Marshal.FreeHGlobal(usnJournalDataBuffer);
                Marshal.FreeHGlobal(mftEnumDataBuffer);
                Marshal.FreeHGlobal(outBuffer);
            }
        }
    }
}


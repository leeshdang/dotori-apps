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

namespace DSA.Core.Models
{
    public class FileItem
    {
        public string Name { get; set; } = string.Empty;
        public string Path { get; set; } = string.Empty;
        public long Size { get; set; }
        public DateTime LastModified { get; set; }
        public bool IsDirectory { get; set; }
        public string Extension { get; set; } = string.Empty;

        // 전체 파일 경로
        public string FullPath => System.IO.Path.Combine(Path, Name);

        // 표시용 파일 크기
        public string FormattedSize
        {
            get
            {
                if (IsDirectory) return "<DIR>";
                if (Size < 1024) return $"{Size} B";
                if (Size < 1024 * 1024) return $"{Size / 1024.0:F1} KB";
                if (Size < 1024 * 1024 * 1024) return $"{Size / (1024.0 * 1024.0):F2} MB";
                return $"{Size / (1024.0 * 1024.0 * 1024.0):F2} GB";
            }
        }

        // 표시용 수정일
        public string FormattedDate => LastModified.ToString("yyyy-MM-dd HH:mm:ss");
    }

    public enum IndexProgressState
    {
        Idle,
        Indexing,
        Completed,
        Failed
    }

    public class IndexStatusEventArgs : EventArgs
    {
        public IndexProgressState State { get; set; }
        public string CurrentDrive { get; set; } = string.Empty;
        public int TotalFilesIndexed { get; set; }
        public string Message { get; set; } = string.Empty;
    }
}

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

namespace DSA.Core.Models
{
    public class AppSettings
    {
        public bool StartWithWindows { get; set; } = false;
        public string ThemeMode { get; set; } = "Dark"; // "System", "Dark", "Light"

        public List<string> ExcludedFolders { get; set; } = new()
        {
            "$Recycle.Bin",
            "System Volume Information",
            "Recovery",
            "$Windows.~BT",
            "$Windows.~WS",
            "/proc",
            "/sys",
            "/dev",
            "/run"
        };

        public List<string> TargetDrives { get; set; } = new();

        public int SearchDebounceMs { get; set; } = 40;
        public int MaxSearchResults { get; set; } = 100000;
    }
}

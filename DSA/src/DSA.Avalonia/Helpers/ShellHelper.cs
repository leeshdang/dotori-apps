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
using System.Diagnostics;
using System.IO;
using DSA.Core.Models;

namespace DSA.Avalonia.Helpers;

public static class ShellHelper
{
    public static void OpenFile(FileItem? item)
    {
        if (item == null) return;
        try
        {
            var fullPath = item.FullPath;
            if (!File.Exists(fullPath) && !Directory.Exists(fullPath)) return;

            if (OperatingSystem.IsWindows())
            {
                Process.Start(new ProcessStartInfo
                {
                    FileName = fullPath,
                    UseShellExecute = true
                });
            }
            else
            {
                Process.Start(new ProcessStartInfo
                {
                    FileName = "xdg-open",
                    Arguments = $"\"{fullPath}\"",
                    UseShellExecute = false
                });
            }
        }
        catch (Exception ex)
        {
            Debug.WriteLine($"OpenFile error: {ex.Message}");
        }
    }

    public static void OpenFolder(FileItem? item)
    {
        if (item == null) return;
        try
        {
            var fullPath = item.FullPath;
            if (OperatingSystem.IsWindows())
            {
                if (File.Exists(fullPath))
                {
                    Process.Start("explorer.exe", $"/select,\"{fullPath}\"");
                }
                else if (Directory.Exists(fullPath))
                {
                    Process.Start("explorer.exe", $"\"{fullPath}\"");
                }
                else if (Directory.Exists(item.Path))
                {
                    Process.Start("explorer.exe", $"\"{item.Path}\"");
                }
            }
            else
            {
                string target = File.Exists(fullPath) ? Path.GetDirectoryName(fullPath) ?? fullPath : fullPath;
                Process.Start(new ProcessStartInfo
                {
                    FileName = "xdg-open",
                    Arguments = $"\"{target}\"",
                    UseShellExecute = false
                });
            }
        }
        catch (Exception ex)
        {
            Debug.WriteLine($"OpenFolder error: {ex.Message}");
        }
    }
}

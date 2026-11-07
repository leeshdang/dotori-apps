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
using System.Windows;
using DSA.Core.Models;
using DSA.Core.Native;

namespace DSA.UI.Helpers
{
    public static class ShellHelper
    {
        public static void OpenFile(FileItem? item)
        {
            if (item == null) return;
            try
            {
                var fullPath = item.FullPath;
                if (!File.Exists(fullPath) && !Directory.Exists(fullPath)) return;

                var psi = new ProcessStartInfo
                {
                    FileName = fullPath,
                    UseShellExecute = true
                };
                Process.Start(psi);
            }
            catch (Exception ex)
            {
                MessageBox.Show($"파일을 열 수 없습니다:\n{ex.Message}", "오류", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }

        public static void OpenFolder(FileItem? item)
        {
            if (item == null) return;
            try
            {
                var fullPath = item.FullPath;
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
            catch (Exception ex)
            {
                MessageBox.Show($"폴더를 열 수 없습니다:\n{ex.Message}", "오류", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }

        public static void CopyPath(FileItem? item)
        {
            if (item == null) return;
            try
            {
                Clipboard.SetText(item.FullPath);
            }
            catch
            {
                // 클립보드 잠금 예외 무시
            }
        }

        public static void CopyName(FileItem? item)
        {
            if (item == null) return;
            try
            {
                Clipboard.SetText(item.Name);
            }
            catch
            {
            }
        }

        public static void ShowProperties(FileItem? item)
        {
            if (item == null) return;
            try
            {
                var fullPath = item.FullPath;
                if (File.Exists(fullPath) || Directory.Exists(fullPath))
                {
                    Win32Api.ShowFileProperties(fullPath);
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show($"속성을 표시할 수 없습니다:\n{ex.Message}", "오류", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }
    }
}

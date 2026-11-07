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
using System.Runtime.InteropServices;
using Microsoft.VisualBasic.FileIO;

namespace DDC.Core.Services;

/// <summary>
/// 파일 및 디렉터리 제어(탐색기 열기, 휴지통 이동, 영구 삭제, 클립보드) 서비스 인터페이스
/// </summary>
public interface IFileOperationService
{
    void OpenInExplorer(string path);
    bool MoveToRecycleBin(string path, bool isDirectory);
    bool DeletePermanently(string path, bool isDirectory);
    void CopyPathToClipboard(string path);
}

/// <summary>
/// 크로스플랫폼 파일 작업 서비스 구현체
/// </summary>
public class FileOperationService : IFileOperationService
{
    public void OpenInExplorer(string path)
    {
        if (string.IsNullOrWhiteSpace(path)) return;

        try
        {
            if (OperatingSystem.IsWindows())
            {
                if (File.Exists(path))
                {
                    Process.Start(new ProcessStartInfo
                    {
                        FileName = "explorer.exe",
                        Arguments = $"/select,\"{path}\"",
                        UseShellExecute = true
                    });
                }
                else if (Directory.Exists(path))
                {
                    Process.Start(new ProcessStartInfo
                    {
                        FileName = "explorer.exe",
                        Arguments = $"\"{path}\"",
                        UseShellExecute = true
                    });
                }
            }
            else
            {
                // Linux: xdg-open
                string targetPath = File.Exists(path) ? Path.GetDirectoryName(path) ?? path : path;
                Process.Start(new ProcessStartInfo
                {
                    FileName = "xdg-open",
                    Arguments = $"\"{targetPath}\"",
                    UseShellExecute = false
                });
            }
        }
        catch (Exception ex)
        {
            Debug.WriteLine($"OpenInExplorer failed: {ex.Message}");
        }
    }

    public bool MoveToRecycleBin(string path, bool isDirectory)
    {
        if (string.IsNullOrWhiteSpace(path)) return false;

        try
        {
            if (OperatingSystem.IsWindows())
            {
                if (isDirectory)
                {
                    if (Directory.Exists(path))
                    {
                        FileSystem.DeleteDirectory(
                            path,
                            UIOption.OnlyErrorDialogs,
                            RecycleOption.SendToRecycleBin);
                        return true;
                    }
                }
                else
                {
                    if (File.Exists(path))
                    {
                        FileSystem.DeleteFile(
                            path,
                            UIOption.OnlyErrorDialogs,
                            RecycleOption.SendToRecycleBin);
                        return true;
                    }
                }
            }
            else
            {
                // Linux Freedesktop Trash
                string home = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
                string trashDir = Path.Combine(home, ".local", "share", "Trash", "files");
                Directory.CreateDirectory(trashDir);
                string fileName = Path.GetFileName(path);
                string destPath = Path.Combine(trashDir, $"{DateTime.Now:yyyyMMddHHmmss}_{fileName}");
                if (isDirectory && Directory.Exists(path))
                {
                    Directory.Move(path, destPath);
                    return true;
                }
                else if (File.Exists(path))
                {
                    File.Move(path, destPath);
                    return true;
                }
            }
        }
        catch (Exception ex)
        {
            Debug.WriteLine($"MoveToRecycleBin failed: {ex.Message}");
        }

        return false;
    }

    public bool DeletePermanently(string path, bool isDirectory)
    {
        if (string.IsNullOrWhiteSpace(path)) return false;

        try
        {
            if (isDirectory)
            {
                if (Directory.Exists(path))
                {
                    Directory.Delete(path, true);
                    return true;
                }
            }
            else
            {
                if (File.Exists(path))
                {
                    File.Delete(path);
                    return true;
                }
            }
        }
        catch (Exception ex)
        {
            Debug.WriteLine($"DeletePermanently failed: {ex.Message}");
        }

        return false;
    }

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool OpenClipboard(nint hWndNewOwner);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool CloseClipboard();

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool EmptyClipboard();

    [DllImport("user32.dll", SetLastError = true)]
    private static extern nint SetClipboardData(uint uFormat, nint hMem);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern nint GlobalAlloc(uint uFlags, nuint dwBytes);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern nint GlobalLock(nint hMem);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool GlobalUnlock(nint hMem);

    private const uint CF_UNICODETEXT = 13;
    private const uint GMEM_MOVEABLE = 0x0002;

    public void CopyPathToClipboard(string path)
    {
        if (string.IsNullOrWhiteSpace(path)) return;

        if (OperatingSystem.IsWindows())
        {
            try
            {
                if (!OpenClipboard(nint.Zero)) return;

                EmptyClipboard();

                int bytesCount = (path.Length + 1) * sizeof(char);
                nint hGlobal = GlobalAlloc(GMEM_MOVEABLE, (nuint)bytesCount);
                if (hGlobal != nint.Zero)
                {
                    nint target = GlobalLock(hGlobal);
                    if (target != nint.Zero)
                    {
                        Marshal.Copy(path.ToCharArray(), 0, target, path.Length);
                        Marshal.WriteInt16(target + (path.Length * sizeof(char)), 0);
                        GlobalUnlock(hGlobal);
                        SetClipboardData(CF_UNICODETEXT, hGlobal);
                    }
                }

                CloseClipboard();
            }
            catch (Exception ex)
            {
                Debug.WriteLine($"CopyPathToClipboard failed: {ex.Message}");
            }
        }
    }
}

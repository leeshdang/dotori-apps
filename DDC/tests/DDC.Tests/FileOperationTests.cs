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
using System.IO;
using System.Threading;
using System.Windows;
using DDC.Core.Services;
using Xunit;

namespace DDC.Tests;

public class FileOperationTests
{
    private readonly FileOperationService _fileService = new();

    [Fact]
    public void DeletePermanently_DeletesFileAndDirectory()
    {
        string tempDir = Path.Combine(Path.GetTempPath(), "DDC_Test_Del_" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(tempDir);
        string testFile = Path.Combine(tempDir, "sample.txt");
        File.WriteAllText(testFile, "Hello Dotori Disk Check");

        Assert.True(File.Exists(testFile));
        bool fileDeleted = _fileService.DeletePermanently(testFile, isDirectory: false);
        Assert.True(fileDeleted);
        Assert.False(File.Exists(testFile));

        bool dirDeleted = _fileService.DeletePermanently(tempDir, isDirectory: true);
        Assert.True(dirDeleted);
        Assert.False(Directory.Exists(tempDir));
    }

    [Fact]
    public void MoveToRecycleBin_MovesFileSuccessfully()
    {
        string tempDir = Path.Combine(Path.GetTempPath(), "DDC_Test_Recycle_" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(tempDir);
        string testFile = Path.Combine(tempDir, "recycle_me.txt");
        File.WriteAllText(testFile, "To be recycled");

        Assert.True(File.Exists(testFile));
        bool recycled = _fileService.MoveToRecycleBin(testFile, isDirectory: false);
        Assert.True(recycled);
        Assert.False(File.Exists(testFile)); // 휴지통으로 이동되었으므로 기존 위치에는 없음

        // 정리
        if (Directory.Exists(tempDir))
        {
            Directory.Delete(tempDir, true);
        }
    }

    [Fact]
    public void CopyPathToClipboard_CopiesTextSuccessfully()
    {
        string testPath = @"C:\Dotori\Disk\Check.txt";

        // STA 스레드에서 실행
        var thread = new Thread(() =>
        {
            _fileService.CopyPathToClipboard(testPath);
            string clipboardText = Clipboard.GetText();
            Assert.Equal(testPath, clipboardText);
        });
        thread.SetApartmentState(ApartmentState.STA);
        thread.Start();
        thread.Join();
    }
}

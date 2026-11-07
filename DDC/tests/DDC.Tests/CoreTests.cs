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
using System.Linq;
using System.Threading.Tasks;
using Xunit;
using DDC.Core.Models;
using DDC.Core.Services;
using DDC.Core.Treemap;
using DDC.Core.Utils;

namespace DDC.Tests;

public class CoreTests
{
    [Fact]
    public void ByteSizeFormatter_FormatsCorrectly()
    {
        Assert.Equal("0 B", ByteSizeFormatter.Format(0));
        Assert.Equal("500 B", ByteSizeFormatter.Format(500));
        Assert.Equal("1.00 KB", ByteSizeFormatter.Format(1024));
        Assert.Equal("1.50 MB", ByteSizeFormatter.Format((long)(1.5 * 1024 * 1024)));
        Assert.Equal("10.00 GB", ByteSizeFormatter.Format(10L * 1024 * 1024 * 1024));
    }

    [Fact]
    public void DriveService_ReturnsAvailableDrives()
    {
        var driveService = new DriveService();
        var drives = driveService.GetAvailableDrives();

        Assert.NotNull(drives);
        Assert.NotEmpty(drives);
        Assert.Contains(drives, d => d.TotalSizeBytes > 0);
    }

    [Fact]
    public void SquarifiedTreemap_ComputesLayoutValidly()
    {
        var root = new DiskItem
        {
            Name = "Root",
            SizeBytes = 1000,
            IsDirectory = true
        };

        var child1 = new DiskItem { Name = "Child1.mp4", SizeBytes = 600, Extension = ".mp4" };
        var child2 = new DiskItem { Name = "Child2.zip", SizeBytes = 300, Extension = ".zip" };
        var child3 = new DiskItem { Name = "Child3.txt", SizeBytes = 100, Extension = ".txt" };

        root.Children.Add(child1);
        root.Children.Add(child2);
        root.Children.Add(child3);

        double width = 800;
        double height = 600;

        var rects = SquarifiedTreemap.ComputeLayout(root, width, height);

        Assert.Equal(3, rects.Count);
        Assert.All(rects, r =>
        {
            Assert.True(r.Width > 0);
            Assert.True(r.Height > 0);
            Assert.True(r.X >= 0 && r.X + r.Width <= width + 1);
            Assert.True(r.Y >= 0 && r.Y + r.Height <= height + 1);
            Assert.NotNull(r.ColorHex);
        });
    }

    [Fact]
    public async Task FastDiskScanner_ScansDirectoryAndAggregatesMetrics()
    {
        // 테스트용 임시 디렉터리 구성
        string tempDir = Path.Combine(Path.GetTempPath(), "DDC_Test_" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(tempDir);

        try
        {
            string subDirA = Path.Combine(tempDir, "FolderA");
            string subDirB = Path.Combine(tempDir, "FolderB");
            Directory.CreateDirectory(subDirA);
            Directory.CreateDirectory(subDirB);

            // FolderA에 10KB 파일 2개
            File.WriteAllBytes(Path.Combine(subDirA, "file1.bin"), new byte[10 * 1024]);
            File.WriteAllBytes(Path.Combine(subDirA, "file2.bin"), new byte[10 * 1024]);

            // FolderB에 50KB 파일 1개
            File.WriteAllBytes(Path.Combine(subDirB, "large.dat"), new byte[50 * 1024]);

            // 루트에 5KB 파일 1개
            File.WriteAllBytes(Path.Combine(tempDir, "root.txt"), new byte[5 * 1024]);

            var scanner = new FastDiskScanner();
            var scannedRoot = await scanner.ScanAsync(tempDir);

            Assert.NotNull(scannedRoot);
            Assert.Equal(4, scannedRoot.FileCount); // 2 + 1 + 1
            Assert.Equal(2, scannedRoot.FolderCount); // FolderA, FolderB
            Assert.Equal((20 + 50 + 5) * 1024, scannedRoot.SizeBytes);

            // FolderB (50KB) 가 FolderA (20KB) 보다 앞에 정렬되어 있는지
            var folderB = scannedRoot.Children.FirstOrDefault(c => c.Name == "FolderB");
            var folderA = scannedRoot.Children.FirstOrDefault(c => c.Name == "FolderA");

            Assert.NotNull(folderB);
            Assert.NotNull(folderA);
            Assert.Equal(50 * 1024, folderB.SizeBytes);
            Assert.Equal(20 * 1024, folderA.SizeBytes);

            // Top 폴더 조회 테스트
            var topFolders = scanner.GetTopFolders(scannedRoot, 10);
            Assert.Equal(2, topFolders.Count);
            Assert.Equal("FolderB", topFolders[0].Name);
            Assert.Equal("FolderA", topFolders[1].Name);
        }
        finally
        {
            if (Directory.Exists(tempDir))
            {
                Directory.Delete(tempDir, true);
            }
        }
    }
}

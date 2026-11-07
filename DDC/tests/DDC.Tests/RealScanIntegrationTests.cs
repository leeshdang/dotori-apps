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

namespace DDC.Tests;

public class RealScanIntegrationTests
{
    [Fact]
    public async Task RealFileSystemScan_ScansDDCWorkspaceSuccessfully()
    {
        string workspacePath = @"D:\dotoritools\DDC";
        Assert.True(Directory.Exists(workspacePath), "Workspace directory must exist");

        var scanner = new FastDiskScanner();
        var progressReports = new List<ScanProgress>();
        var progress = new Progress<ScanProgress>(p => progressReports.Add(p));

        var rootItem = await scanner.ScanAsync(workspacePath, progress);

        // 1. 기본 검증
        Assert.NotNull(rootItem);
        Assert.True(rootItem.FileCount > 0, "DDC workspace should contain files");
        Assert.True(rootItem.FolderCount > 0, "DDC workspace should contain folders");
        Assert.True(rootItem.SizeBytes > 0, "DDC workspace size should be greater than 0");

        // 2. src, tests 자식 폴더가 발견되는지 검증
        var srcFolder = rootItem.Children.FirstOrDefault(c => c.Name.Equals("src", StringComparison.OrdinalIgnoreCase));
        Assert.NotNull(srcFolder);
        Assert.True(srcFolder.IsDirectory);
        Assert.True(srcFolder.SizeBytes > 0);

        // 3. Squarified Treemap 레이아웃 생성 검증
        var treemapTiles = SquarifiedTreemap.ComputeLayout(rootItem, 1280, 720);
        Assert.NotEmpty(treemapTiles);
        Assert.All(treemapTiles, tile =>
        {
            Assert.True(tile.Width > 0);
            Assert.True(tile.Height > 0);
            Assert.False(string.IsNullOrEmpty(tile.ColorHex));
            Assert.NotNull(tile.Item);
        });

        // 4. TopFolders 추출 검증
        var topFolders = scanner.GetTopFolders(rootItem, 5);
        Assert.NotEmpty(topFolders);
        // 내림차순 정렬 확인
        for (int i = 0; i < topFolders.Count - 1; i++)
        {
            Assert.True(topFolders[i].SizeBytes >= topFolders[i + 1].SizeBytes);
        }
    }
}

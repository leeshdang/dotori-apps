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
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Xunit;
using DDC.Core.Models;
using DDC.Core.Services;
using DDC.UI.Services;
using DDC.UI.ViewModels;

namespace DDC.Tests;

public class MainViewModelTests
{
    private class MockDriveService : IDriveService
    {
        public IReadOnlyList<DriveModel> GetAvailableDrives()
        {
            return new List<DriveModel>
            {
                new DriveModel { Name = @"C:\", VolumeLabel = "OS", TotalSizeBytes = 500L * 1024 * 1024 * 1024, FreeSpaceBytes = 200L * 1024 * 1024 * 1024 },
                new DriveModel { Name = @"D:\", VolumeLabel = "Data", TotalSizeBytes = 1000L * 1024 * 1024 * 1024, FreeSpaceBytes = 600L * 1024 * 1024 * 1024 }
            };
        }
    }

    private class MockDiskScanner : IDiskScanner
    {
        public Task<DiskItem> ScanAsync(string rootPath, IProgress<ScanProgress>? progress = null, CancellationToken cancellationToken = default)
        {
            var root = new DiskItem { Name = rootPath, FullPath = rootPath, IsDirectory = true, SizeBytes = 200L * 1024 * 1024 * 1024 };

            var steam = new DiskItem { Name = "Steam", FullPath = rootPath + "Steam", IsDirectory = true, SizeBytes = 120L * 1024 * 1024 * 1024, FileCount = 15000, FolderCount = 200, Parent = root };
            var games = new DiskItem { Name = "Games", FullPath = rootPath + "Games", IsDirectory = true, SizeBytes = 50L * 1024 * 1024 * 1024, FileCount = 8000, FolderCount = 100, Parent = root };
            var users = new DiskItem { Name = "Users", FullPath = rootPath + "Users", IsDirectory = true, SizeBytes = 20L * 1024 * 1024 * 1024, FileCount = 5000, FolderCount = 50, Parent = root };
            var temp = new DiskItem { Name = "Temp", FullPath = rootPath + "Temp", IsDirectory = true, SizeBytes = 500L * 1024 * 1024, FileCount = 300, FolderCount = 10, Parent = root }; // 500MB
            var small = new DiskItem { Name = "Small", FullPath = rootPath + "Small", IsDirectory = true, SizeBytes = 50L * 1024 * 1024, FileCount = 50, FolderCount = 2, Parent = root }; // 50MB

            root.Children.AddRange(new[] { steam, games, users, temp, small });
            return Task.FromResult(root);
        }

        public IReadOnlyList<DiskItem> GetTopFolders(DiskItem root, int count = 20)
        {
            return root.Children.Where(c => c.IsDirectory).OrderByDescending(c => c.SizeBytes).Take(count).ToList();
        }

        public IReadOnlyList<DiskItem> GetTopFiles(DiskItem root, int count = 20)
        {
            return new List<DiskItem>();
        }
    }

    private MainViewModel CreateViewModel()
    {
        return new MainViewModel(
            new MockDriveService(),
            new MockDiskScanner(),
            new FileOperationService(),
            new ThemeService());
    }

    [Fact]
    public void ViewModel_LoadsAvailableDrivesAndSetsDefault()
    {
        var vm = CreateViewModel();

        Assert.Equal(2, vm.AvailableDrives.Count);
        Assert.NotNull(vm.SelectedDrive);
        Assert.Equal(@"C:\", vm.SelectedDrive.Name);
    }

    [Fact]
    public async Task ViewModel_StartScan_LoadsItemsAndUpdatesStatus()
    {
        var vm = CreateViewModel();
        await vm.StartScanAsync();

        Assert.NotNull(vm.RootItem);
        Assert.Single(vm.TreeRootItems);
        Assert.Equal(5, vm.GridItems.Count);
        Assert.Contains("분석 완료", vm.StatusMessage);
    }

    [Fact]
    public async Task ViewModel_Sorting_ChangesItemOrder()
    {
        var vm = CreateViewModel();
        await vm.StartScanAsync();

        // 1. 크기순 내림차순 (기본)
        Assert.Equal("Steam", vm.GridItems[0].Name); // 120GB
        Assert.Equal("Small", vm.GridItems[4].Name); // 50MB

        // 2. 크기순 오름차순 토글
        vm.SortBy("Size");
        Assert.False(vm.IsSortDescending);
        Assert.Equal("Small", vm.GridItems[0].Name); // 50MB
        Assert.Equal("Steam", vm.GridItems[4].Name); // 120GB

        // 3. 이름순 정렬
        vm.SortBy("Name");
        Assert.True(vm.IsSortDescending);
        Assert.Equal("Users", vm.GridItems[0].Name);

        vm.SortBy("Name"); // 이름 오름차순
        Assert.False(vm.IsSortDescending);
        Assert.Equal("Games", vm.GridItems[0].Name);

        // 4. 파일수순 정렬
        vm.SortBy("FileCount");
        Assert.True(vm.IsSortDescending);
        Assert.Equal("Steam", vm.GridItems[0].Name); // 15,000 files
    }

    [Fact]
    public async Task ViewModel_FiltersBySize_Correctly()
    {
        var vm = CreateViewModel();
        await vm.StartScanAsync();

        // 전체: 5개
        Assert.Equal(5, vm.GridItems.Count);

        // 100MB 이상: Small(50MB) 제외 => 4개
        vm.SelectedFilter = SizeFilterOption.Over100MB;
        Assert.Equal(4, vm.GridItems.Count);
        Assert.DoesNotContain(vm.GridItems, i => i.Name == "Small");

        // 1GB 이상: Temp(500MB), Small(50MB) 제외 => 3개 (Steam, Games, Users)
        vm.SelectedFilter = SizeFilterOption.Over1GB;
        Assert.Equal(3, vm.GridItems.Count);

        // 10GB 이상: Steam(120GB), Games(50GB), Users(20GB) => 3개
        vm.SelectedFilter = SizeFilterOption.Over10GB;
        Assert.Equal(3, vm.GridItems.Count);

        // 다시 전체로
        vm.SelectedFilter = SizeFilterOption.All;
        Assert.Equal(5, vm.GridItems.Count);
    }

    [Fact]
    public async Task ViewModel_FiltersBySearchText_Correctly()
    {
        var vm = CreateViewModel();
        await vm.StartScanAsync();

        vm.FilterSearchText = "gam";
        Assert.Single(vm.GridItems);
        Assert.Equal("Games", vm.GridItems[0].Name);

        vm.FilterSearchText = string.Empty;
        Assert.Equal(5, vm.GridItems.Count);
    }

    [Fact]
    public async Task ViewModel_Top20Mode_ExtractsTopFolders()
    {
        var vm = CreateViewModel();
        await vm.StartScanAsync();

        vm.IsTop20Mode = true;
        Assert.True(vm.GridItems.Count > 0);
        Assert.Equal("Steam", vm.GridItems[0].Name);
    }
}

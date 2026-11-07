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
using System.Collections.ObjectModel;
using System.IO;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Avalonia;
using Avalonia.Styling;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using DDC.Core.Models;
using DDC.Core.Services;

namespace DDC.Avalonia.ViewModels;

public enum SortField
{
    Name,
    Size,
    FileCount
}

public partial class MainViewModel : ViewModelBase
{
    private readonly IDriveService _driveService;
    private readonly IDiskScanner _diskScanner;
    private readonly IFileOperationService _fileOperationService;

    private CancellationTokenSource? _scanCts;

    [ObservableProperty]
    private ObservableCollection<DriveModel> _availableDrives = new();

    [ObservableProperty]
    private DriveModel? _selectedDrive;

    [ObservableProperty]
    private DiskItem? _rootItem;

    [ObservableProperty]
    private ObservableCollection<DiskItem> _treeRootItems = new();

    [ObservableProperty]
    private DiskItem? _selectedNode;

    [ObservableProperty]
    private ObservableCollection<DiskItem> _gridItems = new();

    [ObservableProperty]
    private bool _isScanning;

    [ObservableProperty]
    private string _statusMessage = "드라이브를 선택하고 [분석 시작]을 누르세요.";

    [ObservableProperty]
    private string _currentDirectory = string.Empty;

    [ObservableProperty]
    private long _scannedFiles;

    [ObservableProperty]
    private long _scannedFolders;

    [ObservableProperty]
    private string _scannedSpeed = string.Empty;

    [ObservableProperty]
    private TimeSpan _scanElapsed;

    [ObservableProperty]
    private SizeFilterOption _selectedFilter = SizeFilterOption.All;

    [ObservableProperty]
    private string _filterSearchText = string.Empty;

    [ObservableProperty]
    private bool _isTop20Mode;

    [ObservableProperty]
    private SortField _currentSortField = SortField.Size;

    [ObservableProperty]
    private bool _isSortDescending = true;

    [ObservableProperty]
    private bool _isDarkMode = true;

    // Dotori Basic Rule: 햄버거 메뉴 및 모달 상태
    [ObservableProperty]
    private bool _isMenuOpen;

    [ObservableProperty]
    private bool _isPrivacyOpen;

    [ObservableProperty]
    private bool _isTermsOpen;

    [ObservableProperty]
    private bool _isAboutOpen;

    [ObservableProperty]
    private string _currentLanguage = "ko";

    public IReadOnlyList<SizeFilterOption> FilterOptions { get; } = new[]
    {
        SizeFilterOption.All,
        SizeFilterOption.Over100MB,
        SizeFilterOption.Over1GB,
        SizeFilterOption.Over10GB
    };

    public MainViewModel() : this(new DriveService(), new FastDiskScanner(), new FileOperationService())
    {
    }

    public MainViewModel(
        IDriveService driveService,
        IDiskScanner diskScanner,
        IFileOperationService fileOperationService)
    {
        _driveService = driveService;
        _diskScanner = diskScanner;
        _fileOperationService = fileOperationService;

        LoadDrives();
    }

    public void LoadDrives()
    {
        AvailableDrives.Clear();
        var drives = _driveService.GetAvailableDrives();
        foreach (var drive in drives)
        {
            AvailableDrives.Add(drive);
        }

        if (OperatingSystem.IsWindows())
        {
            SelectedDrive = AvailableDrives.FirstOrDefault(d => d.Name.StartsWith("C", StringComparison.OrdinalIgnoreCase))
                            ?? AvailableDrives.FirstOrDefault();
        }
        else
        {
            SelectedDrive = AvailableDrives.FirstOrDefault(d => d.Name == "/")
                            ?? AvailableDrives.FirstOrDefault();
        }
    }

    partial void OnSelectedNodeChanged(DiskItem? value)
    {
        if (!IsTop20Mode)
        {
            UpdateGridItems();
        }
    }

    partial void OnFilterSearchTextChanged(string value)
    {
        UpdateGridItems();
    }

    partial void OnSelectedFilterChanged(SizeFilterOption value)
    {
        UpdateGridItems();
    }

    partial void OnIsTop20ModeChanged(bool value)
    {
        UpdateGridItems();
    }

    [RelayCommand]
    public async Task StartScanAsync()
    {
        if (SelectedDrive == null || IsScanning) return;

        IsScanning = true;
        StatusMessage = $"{SelectedDrive.Name} 드라이브 분석 중...";
        CurrentDirectory = string.Empty;
        ScannedFiles = 0;
        ScannedFolders = 0;
        ScannedSpeed = "0 파일/초";

        _scanCts = new CancellationTokenSource();
        var progress = new Progress<ScanProgress>(p =>
        {
            ScannedFiles = p.ScannedFiles;
            ScannedFolders = p.ScannedFolders;
            CurrentDirectory = p.CurrentDirectory;
            ScanElapsed = p.Elapsed;
            ScannedSpeed = p.FormattedFilesPerSecond;
            StatusMessage = $"스캔 중: {p.ScannedFiles:N0}개 파일 ({p.FormattedScannedBytes})";
        });

        try
        {
            var scannedRoot = await _diskScanner.ScanAsync(SelectedDrive.Name, progress, _scanCts.Token);

            RootItem = scannedRoot;
            TreeRootItems.Clear();
            TreeRootItems.Add(scannedRoot);
            scannedRoot.IsExpanded = true;

            SelectedNode = scannedRoot;
            StatusMessage = $"분석 완료! 총 {scannedRoot.FileCount:N0}개 파일, {scannedRoot.FolderCount:N0}개 폴더 ({scannedRoot.FormattedSize}) 소요시간: {ScanElapsed:mm\\:ss}";
        }
        catch (OperationCanceledException)
        {
            StatusMessage = "스캔이 사용자에 의해 중단되었습니다.";
        }
        catch (Exception ex)
        {
            StatusMessage = $"스캔 오류: {ex.Message}";
        }
        finally
        {
            IsScanning = false;
            _scanCts?.Dispose();
            _scanCts = null;
        }
    }

    [RelayCommand]
    public void CancelScan()
    {
        if (IsScanning && _scanCts != null)
        {
            _scanCts.Cancel();
            StatusMessage = "스캔 중단 요청 중...";
        }
    }

    [RelayCommand]
    public async Task RefreshScanAsync()
    {
        await StartScanAsync();
    }

    [RelayCommand]
    public void ToggleTheme()
    {
        IsDarkMode = !IsDarkMode;
        if (Application.Current != null)
        {
            Application.Current.RequestedThemeVariant = IsDarkMode ? ThemeVariant.Dark : ThemeVariant.Light;
        }
    }

    [RelayCommand]
    public void ToggleMenu()
    {
        IsMenuOpen = !IsMenuOpen;
    }

    [RelayCommand]
    public void OpenPrivacy()
    {
        IsMenuOpen = false;
        IsPrivacyOpen = true;
    }

    [RelayCommand]
    public void ClosePrivacy()
    {
        IsPrivacyOpen = false;
    }

    [RelayCommand]
    public void OpenTerms()
    {
        IsMenuOpen = false;
        IsTermsOpen = true;
    }

    [RelayCommand]
    public void CloseTerms()
    {
        IsTermsOpen = false;
    }

    [RelayCommand]
    public void OpenAbout()
    {
        IsMenuOpen = false;
        IsAboutOpen = true;
    }

    [RelayCommand]
    public void CloseAbout()
    {
        IsAboutOpen = false;
    }

    [RelayCommand]
    public void ChangeLanguage(string lang)
    {
        CurrentLanguage = lang;
        IsMenuOpen = false;
    }

    [RelayCommand]
    public void SortBy(string fieldName)
    {
        if (Enum.TryParse<SortField>(fieldName, true, out var field))
        {
            if (CurrentSortField == field)
            {
                IsSortDescending = !IsSortDescending;
            }
            else
            {
                CurrentSortField = field;
                IsSortDescending = true;
            }
            UpdateGridItems();
        }
    }

    public void UpdateGridItems()
    {
        GridItems.Clear();

        if (RootItem == null) return;

        IEnumerable<DiskItem> source;

        if (IsTop20Mode)
        {
            source = _diskScanner.GetTopFiles(RootItem, 20);
        }
        else
        {
            var target = SelectedNode ?? RootItem;
            source = target.Children;
        }

        long minBytes = (long)SelectedFilter;
        if (minBytes > 0)
        {
            source = source.Where(i => i.SizeBytes >= minBytes);
        }

        if (!string.IsNullOrWhiteSpace(FilterSearchText))
        {
            string query = FilterSearchText.Trim();
            source = source.Where(i => i.Name.Contains(query, StringComparison.OrdinalIgnoreCase));
        }

        source = CurrentSortField switch
        {
            SortField.Name => IsSortDescending
                ? source.OrderByDescending(i => i.Name)
                : source.OrderBy(i => i.Name),
            SortField.FileCount => IsSortDescending
                ? source.OrderByDescending(i => i.FileCount)
                : source.OrderBy(i => i.FileCount),
            _ => IsSortDescending
                ? source.OrderByDescending(i => i.SizeBytes)
                : source.OrderBy(i => i.SizeBytes)
        };

        foreach (var item in source)
        {
            GridItems.Add(item);
        }
    }

    #region Context Menu File Operations

    [RelayCommand]
    public void OpenInExplorer(DiskItem? item)
    {
        if (item == null) return;
        _fileOperationService.OpenInExplorer(item.FullPath);
    }

    [RelayCommand]
    public void MoveToRecycleBin(DiskItem? item)
    {
        if (item == null) return;

        bool success = _fileOperationService.MoveToRecycleBin(item.FullPath, item.IsDirectory);
        if (success)
        {
            RemoveItemFromTree(item);
            StatusMessage = $"'{item.Name}' 항목을 휴지통으로 이동했습니다.";
        }
        else
        {
            StatusMessage = $"'{item.Name}' 항목을 휴지통으로 이동하지 못했습니다.";
        }
    }

    [RelayCommand]
    public void DeletePermanently(DiskItem? item)
    {
        if (item == null) return;

        bool success = _fileOperationService.DeletePermanently(item.FullPath, item.IsDirectory);
        if (success)
        {
            RemoveItemFromTree(item);
            StatusMessage = $"'{item.Name}' 항목을 영구 삭제했습니다.";
        }
        else
        {
            StatusMessage = $"'{item.Name}' 항목을 영구 삭제하지 못했습니다.";
        }
    }

    [RelayCommand]
    public void CopyPath(DiskItem? item)
    {
        if (item == null) return;
        _fileOperationService.CopyPathToClipboard(item.FullPath);
        StatusMessage = $"경로가 클립보드에 복사되었습니다: {item.FullPath}";
    }

    private void RemoveItemFromTree(DiskItem item)
    {
        if (item.Parent != null)
        {
            item.Parent.Children.Remove(item);
            item.Parent.SizeBytes -= item.SizeBytes;
            item.Parent.FileCount -= item.FileCount;
            if (item.IsDirectory) item.Parent.FolderCount--;

            var ancestor = item.Parent.Parent;
            while (ancestor != null)
            {
                ancestor.SizeBytes -= item.SizeBytes;
                ancestor.FileCount -= item.FileCount;
                ancestor = ancestor.Parent;
            }
        }

        GridItems.Remove(item);
    }

    #endregion
}

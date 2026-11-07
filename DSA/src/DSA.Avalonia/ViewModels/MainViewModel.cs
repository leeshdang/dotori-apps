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
using System.Diagnostics;
using System.Threading;
using System.Threading.Tasks;
using Avalonia;
using Avalonia.Styling;
using Avalonia.Threading;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using DSA.Avalonia.Helpers;
using DSA.Core.Indexing;
using DSA.Core.Models;
using DSA.Core.Search;
using DSA.Core.Settings;

namespace DSA.Avalonia.ViewModels;

public partial class MainViewModel : ViewModelBase
{
    private readonly IndexManager _indexManager = new();
    private readonly SearchEngine _searchEngine = new();
    private readonly SettingsManager _settingsManager = new();
    private AppSettings _settings;

    private readonly DispatcherTimer _debounceTimer;
    private CancellationTokenSource? _searchCts;
    private CancellationTokenSource? _indexCts;

    [ObservableProperty]
    private string _searchText = string.Empty;

    [ObservableProperty]
    private string _statusMessage = "초기화 중...";

    [ObservableProperty]
    private string _resultCountText = "결과: 0개";

    [ObservableProperty]
    private bool _isIndexing;

    [ObservableProperty]
    private FileItem? _selectedItem;

    [ObservableProperty]
    private SortColumn _currentSortColumn = SortColumn.Name;

    [ObservableProperty]
    private bool _sortAscending = true;

    [ObservableProperty]
    private bool _isDarkMode = true;

    // Dotori Basic Rule 모달 및 언어 상태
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

    public ObservableCollection<FileItem> SearchResults { get; } = new();

    public MainViewModel()
    {
        _settings = _settingsManager.Load();

        _debounceTimer = new DispatcherTimer
        {
            Interval = TimeSpan.FromMilliseconds(150)
        };
        _debounceTimer.Tick += (s, e) =>
        {
            _debounceTimer.Stop();
            ExecuteSearch();
        };

        _indexManager.StatusChanged += (s, e) =>
        {
            Dispatcher.UIThread.Post(() =>
            {
                StatusMessage = e.Message;
            });
        };

        // 앱 시작 시 자동 색인 빌드
        _ = RebuildIndexAsync();
    }

    partial void OnSearchTextChanged(string value)
    {
        _debounceTimer.Stop();
        _debounceTimer.Start();
    }

    [RelayCommand]
    public void ClearSearch()
    {
        SearchText = string.Empty;
        ExecuteSearch();
    }

    [RelayCommand]
    public async Task RebuildIndexAsync()
    {
        if (IsIndexing) return;

        IsIndexing = true;
        StatusMessage = "디스크 인덱싱을 준비하는 중...";
        _indexCts = new CancellationTokenSource();

        var sw = Stopwatch.StartNew();

        try
        {
            int count = await _indexManager.BuildIndexAsync(_settings, _indexCts.Token);
            sw.Stop();
            StatusMessage = $"색인 완료! 총 {count:N0}개 항목 (소요: {sw.Elapsed.TotalSeconds:F1}초)";
            ExecuteSearch();
        }
        catch (OperationCanceledException)
        {
            StatusMessage = "색인이 취소되었습니다.";
        }
        catch (Exception ex)
        {
            StatusMessage = $"색인 오류: {ex.Message}";
        }
        finally
        {
            IsIndexing = false;
            _indexCts?.Dispose();
            _indexCts = null;
        }
    }

    [RelayCommand]
    public void Sort(string columnStr)
    {
        if (Enum.TryParse<SortColumn>(columnStr, true, out var col))
        {
            if (CurrentSortColumn == col)
            {
                SortAscending = !SortAscending;
            }
            else
            {
                CurrentSortColumn = col;
                SortAscending = true;
            }
            ExecuteSearch();
        }
    }

    public void ExecuteSearch()
    {
        _searchCts?.Cancel();
        _searchCts = new CancellationTokenSource();
        var token = _searchCts.Token;

        var sw = Stopwatch.StartNew();
        var files = _indexManager.GetIndexedFiles();

        Task.Run(() =>
        {
            if (token.IsCancellationRequested) return;

            var results = _searchEngine.Search(
                files,
                SearchText,
                CurrentSortColumn,
                SortAscending,
                maxResults: 1000,
                token
            );

            sw.Stop();

            if (token.IsCancellationRequested) return;

            Dispatcher.UIThread.Post(() =>
            {
                SearchResults.Clear();
                foreach (var item in results)
                {
                    SearchResults.Add(item);
                }
                ResultCountText = $"결과: {results.Count:N0}개 (검색: {sw.ElapsedMilliseconds}ms)";
            });
        }, token);
    }

    [RelayCommand]
    public void OpenFile(FileItem? item)
    {
        ShellHelper.OpenFile(item ?? SelectedItem);
    }

    [RelayCommand]
    public void OpenFolder(FileItem? item)
    {
        ShellHelper.OpenFolder(item ?? SelectedItem);
    }

    [RelayCommand]
    public void CopyPath(FileItem? item)
    {
        var target = item ?? SelectedItem;
        if (target == null) return;
        StatusMessage = $"경로 복사됨: {target.FullPath}";
    }

    [RelayCommand]
    public void CopyName(FileItem? item)
    {
        var target = item ?? SelectedItem;
        if (target == null) return;
        StatusMessage = $"이름 복사됨: {target.Name}";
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
    public void ToggleMenu() => IsMenuOpen = !IsMenuOpen;

    [RelayCommand]
    public void OpenPrivacy() { IsMenuOpen = false; IsPrivacyOpen = true; }

    [RelayCommand]
    public void ClosePrivacy() => IsPrivacyOpen = false;

    [RelayCommand]
    public void OpenTerms() { IsMenuOpen = false; IsTermsOpen = true; }

    [RelayCommand]
    public void CloseTerms() => IsTermsOpen = false;

    [RelayCommand]
    public void OpenAbout() { IsMenuOpen = false; IsAboutOpen = true; }

    [RelayCommand]
    public void CloseAbout() => IsAboutOpen = false;

    [RelayCommand]
    public void ChangeLanguage(string lang)
    {
        CurrentLanguage = lang;
        IsMenuOpen = false;
    }
}

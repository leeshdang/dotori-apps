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
using System.Threading;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Input;
using System.Windows.Threading;
using DSA.Core.Indexing;
using DSA.Core.Models;
using DSA.Core.Search;
using DSA.Core.Settings;
using DSA.UI.Helpers;
using DSA.UI.Themes;
using DSA.UI.Views;

namespace DSA.UI.ViewModels
{
    public class MainViewModel : ViewModelBase
    {
        private readonly IndexManager _indexManager = new();
        private readonly SearchEngine _searchEngine = new();
        private readonly SettingsManager _settingsManager = new();
        private AppSettings _settings;

        private string _searchText = string.Empty;
        private string _statusMessage = "초기화 중...";
        private string _resultCountText = "결과: 0개";
        private bool _isIndexing;
        private FileItem? _selectedItem;

        private SortColumn _currentSortColumn = SortColumn.Name;
        private bool _sortAscending = true;

        private readonly DispatcherTimer _debounceTimer;
        private CancellationTokenSource? _searchCts;

        public ObservableCollection<FileItem> SearchResults { get; } = new();

        public string SearchText
        {
            get => _searchText;
            set
            {
                if (SetProperty(ref _searchText, value))
                {
                    // 타이핑 즉시 디바운스 타이머 리셋
                    _debounceTimer.Stop();
                    _debounceTimer.Start();
                }
            }
        }

        public string StatusMessage
        {
            get => _statusMessage;
            set => SetProperty(ref _statusMessage, value);
        }

        public string ResultCountText
        {
            get => _resultCountText;
            set => SetProperty(ref _resultCountText, value);
        }

        public bool IsIndexing
        {
            get => _isIndexing;
            set => SetProperty(ref _isIndexing, value);
        }

        public FileItem? SelectedItem
        {
            get => _selectedItem;
            set => SetProperty(ref _selectedItem, value);
        }

        // Commands
        public ICommand OpenFileCommand { get; }
        public ICommand OpenFolderCommand { get; }
        public ICommand CopyPathCommand { get; }
        public ICommand CopyNameCommand { get; }
        public ICommand ShowPropertiesCommand { get; }
        public ICommand SortCommand { get; }
        public ICommand RebuildIndexCommand { get; }
        public ICommand OpenSettingsCommand { get; }
        public ICommand ClearSearchCommand { get; }

        public MainViewModel()
        {
            _settings = _settingsManager.Load();
            ThemeManager.ApplyTheme(_settings.ThemeMode);
            ThemeManager.WatchSystemThemeChanges(() =>
            {
                if (string.Equals(_settings.ThemeMode, "System", StringComparison.OrdinalIgnoreCase))
                {
                    ThemeManager.ApplyTheme("System");
                }
            });

            _debounceTimer = new DispatcherTimer
            {
                Interval = TimeSpan.FromMilliseconds(_settings.SearchDebounceMs)
            };
            _debounceTimer.Tick += (s, e) =>
            {
                _debounceTimer.Stop();
                ExecuteSearchAsync();
            };

            // 커맨드 바인딩
            OpenFileCommand = new RelayCommand(param => ShellHelper.OpenFile(param as FileItem ?? SelectedItem));
            OpenFolderCommand = new RelayCommand(param => ShellHelper.OpenFolder(param as FileItem ?? SelectedItem));
            CopyPathCommand = new RelayCommand(param => ShellHelper.CopyPath(param as FileItem ?? SelectedItem));
            CopyNameCommand = new RelayCommand(param => ShellHelper.CopyName(param as FileItem ?? SelectedItem));
            ShowPropertiesCommand = new RelayCommand(param => ShellHelper.ShowProperties(param as FileItem ?? SelectedItem));

            SortCommand = new RelayCommand(param =>
            {
                if (param is string colStr && Enum.TryParse<SortColumn>(colStr, out var col))
                {
                    if (_currentSortColumn == col)
                    {
                        _sortAscending = !_sortAscending;
                    }
                    else
                    {
                        _currentSortColumn = col;
                        _sortAscending = true;
                    }
                    ExecuteSearchAsync();
                }
            });

            RebuildIndexCommand = new RelayCommand(async _ => await StartIndexingAsync());
            OpenSettingsCommand = new RelayCommand(_ => OpenSettings());
            ClearSearchCommand = new RelayCommand(_ => SearchText = string.Empty);

            _indexManager.StatusChanged += (s, e) =>
            {
                Application.Current.Dispatcher.Invoke(() =>
                {
                    StatusMessage = e.Message;
                    IsIndexing = e.State == IndexProgressState.Indexing;
                });
            };
        }

        public async Task InitializeAsync()
        {
            await StartIndexingAsync();
        }

        public async Task StartIndexingAsync()
        {
            if (IsIndexing) return;
            IsIndexing = true;
            try
            {
                int totalIndexed = await _indexManager.BuildIndexAsync(_settings);
                StatusMessage = $"준비 완료 (총 {totalIndexed:N0}개 파일)";
                ExecuteSearchAsync();
            }
            catch (Exception ex)
            {
                StatusMessage = $"인덱싱 오류: {ex.Message}";
            }
            finally
            {
                IsIndexing = false;
            }
        }

        private void ExecuteSearchAsync()
        {
            _searchCts?.Cancel();
            _searchCts = new CancellationTokenSource();
            var ct = _searchCts.Token;

            var query = SearchText;
            var sourceFiles = _indexManager.GetIndexedFiles();
            var sortCol = _currentSortColumn;
            var sortAsc = _sortAscending;
            var maxResults = _settings.MaxSearchResults;

            Task.Run(() =>
            {
                var sw = System.Diagnostics.Stopwatch.StartNew();
                var results = _searchEngine.Search(sourceFiles, query, sortCol, sortAsc, maxResults, ct);
                sw.Stop();

                if (ct.IsCancellationRequested) return;

                Application.Current.Dispatcher.Invoke(() =>
                {
                    SearchResults.Clear();
                    foreach (var item in results)
                    {
                        SearchResults.Add(item);
                    }

                    ResultCountText = $"결과: {results.Count:N0} / {sourceFiles.Count:N0} 항목 ({sw.ElapsedMilliseconds} ms)";
                });
            }, ct);
        }

        private void OpenSettings()
        {
            var settingsVm = new SettingsViewModel(_settingsManager, _settings, async () =>
            {
                await StartIndexingAsync();
            });

            var settingsWindow = new SettingsWindow(settingsVm)
            {
                Owner = Application.Current.MainWindow
            };
            settingsWindow.ShowDialog();
        }
    }
}

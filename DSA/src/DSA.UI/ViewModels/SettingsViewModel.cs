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
using System.Collections.ObjectModel;
using System.Windows.Input;
using DSA.Core.Models;
using DSA.Core.Settings;
using DSA.UI.Helpers;
using DSA.UI.Themes;

namespace DSA.UI.ViewModels
{
    public class SettingsViewModel : ViewModelBase
    {
        private readonly SettingsManager _settingsManager;
        private readonly AppSettings _currentSettings;
        private readonly Action _onRebuildIndexRequested;

        private bool _startWithWindows;
        private string _themeMode = "System";
        private string _newExcludedFolder = string.Empty;

        public ObservableCollection<string> ExcludedFolders { get; }

        public bool StartWithWindows
        {
            get => _startWithWindows;
            set
            {
                if (SetProperty(ref _startWithWindows, value))
                {
                    _currentSettings.StartWithWindows = value;
                }
            }
        }

        public string ThemeMode
        {
            get => _themeMode;
            set
            {
                if (SetProperty(ref _themeMode, value))
                {
                    _currentSettings.ThemeMode = value;
                    ThemeManager.ApplyTheme(value);
                }
            }
        }

        public string NewExcludedFolder
        {
            get => _newExcludedFolder;
            set => SetProperty(ref _newExcludedFolder, value);
        }

        public ICommand AddExcludedFolderCommand { get; }
        public ICommand RemoveExcludedFolderCommand { get; }
        public ICommand ResetDefaultExcludedCommand { get; }
        public ICommand RebuildIndexCommand { get; }
        public ICommand SaveSettingsCommand { get; }

        public event Action? CloseRequested;

        public SettingsViewModel(SettingsManager settingsManager, AppSettings settings, Action onRebuildIndexRequested)
        {
            _settingsManager = settingsManager;
            _currentSettings = settings;
            _onRebuildIndexRequested = onRebuildIndexRequested;

            _startWithWindows = settings.StartWithWindows;
            _themeMode = settings.ThemeMode;
            ExcludedFolders = new ObservableCollection<string>(settings.ExcludedFolders);

            AddExcludedFolderCommand = new RelayCommand(_ => AddExcludedFolder());
            RemoveExcludedFolderCommand = new RelayCommand(param =>
            {
                if (param is string folder)
                {
                    ExcludedFolders.Remove(folder);
                }
            });
            ResetDefaultExcludedCommand = new RelayCommand(_ =>
            {
                var defaults = new AppSettings().ExcludedFolders;
                ExcludedFolders.Clear();
                foreach (var d in defaults) ExcludedFolders.Add(d);
            });

            RebuildIndexCommand = new RelayCommand(_ =>
            {
                Save();
                _onRebuildIndexRequested?.Invoke();
                CloseRequested?.Invoke();
            });

            SaveSettingsCommand = new RelayCommand(_ =>
            {
                Save();
                CloseRequested?.Invoke();
            });
        }

        private void AddExcludedFolder()
        {
            if (!string.IsNullOrWhiteSpace(NewExcludedFolder) && !ExcludedFolders.Contains(NewExcludedFolder.Trim()))
            {
                ExcludedFolders.Add(NewExcludedFolder.Trim());
                NewExcludedFolder = string.Empty;
            }
        }

        private void Save()
        {
            _currentSettings.StartWithWindows = StartWithWindows;
            _currentSettings.ThemeMode = ThemeMode;
            _currentSettings.ExcludedFolders.Clear();
            _currentSettings.ExcludedFolders.AddRange(ExcludedFolders);
            _settingsManager.Save(_currentSettings);
        }
    }
}

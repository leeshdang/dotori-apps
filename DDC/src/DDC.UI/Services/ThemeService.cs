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
using System.Windows;

namespace DDC.UI.Services;

public interface IThemeService
{
    bool IsDarkMode { get; set; }
    event Action<bool>? ThemeChanged;
    void ToggleTheme();
}

public class ThemeService : IThemeService
{
    private bool _isDarkMode = true; // 기본값 다크모드

    public bool IsDarkMode
    {
        get => _isDarkMode;
        set
        {
            if (_isDarkMode != value)
            {
                _isDarkMode = value;
                ApplyTheme(_isDarkMode);
                ThemeChanged?.Invoke(_isDarkMode);
            }
        }
    }

    public event Action<bool>? ThemeChanged;

    public void ToggleTheme()
    {
        IsDarkMode = !IsDarkMode;
    }

    public void ApplyTheme(bool isDark)
    {
        var app = Application.Current;
        if (app == null) return;

        var uriString = isDark ? "Themes/DarkTheme.xaml" : "Themes/LightTheme.xaml";
        var dictUri = new Uri(uriString, UriKind.Relative);

        var newDict = new ResourceDictionary { Source = dictUri };

        // 기존 Theme 딕셔너리 교체
        for (int i = 0; i < app.Resources.MergedDictionaries.Count; i++)
        {
            var dict = app.Resources.MergedDictionaries[i];
            if (dict.Source != null && dict.Source.OriginalString.Contains("Theme.xaml"))
            {
                app.Resources.MergedDictionaries[i] = newDict;
                return;
            }
        }

        app.Resources.MergedDictionaries.Add(newDict);
    }
}

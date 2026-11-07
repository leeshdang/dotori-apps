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
using Microsoft.Win32;

namespace DSA.UI.Themes
{
    public static class ThemeManager
    {
        private const string PersonalizeKey = @"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize";
        private const string AppsUseLightThemeValue = "AppsUseLightTheme";

        public static void ApplyTheme(string themeMode)
        {
            bool isDark = false;

            if (string.Equals(themeMode, "Dark", StringComparison.OrdinalIgnoreCase))
            {
                isDark = true;
            }
            else if (string.Equals(themeMode, "Light", StringComparison.OrdinalIgnoreCase))
            {
                isDark = false;
            }
            else
            {
                // "System" 모드: Windows 테마 감지
                isDark = IsSystemInDarkTheme();
            }

            var themeUri = isDark
                ? new Uri("Themes/DarkTheme.xaml", UriKind.Relative)
                : new Uri("Themes/LightTheme.xaml", UriKind.Relative);

            var dict = new ResourceDictionary { Source = themeUri };

            var appResources = Application.Current.Resources;
            // 이전 테마 사전 교체
            for (int i = 0; i < appResources.MergedDictionaries.Count; i++)
            {
                var md = appResources.MergedDictionaries[i];
                if (md.Source != null && (md.Source.OriginalString.Contains("DarkTheme") || md.Source.OriginalString.Contains("LightTheme")))
                {
                    appResources.MergedDictionaries.RemoveAt(i);
                    break;
                }
            }
            appResources.MergedDictionaries.Add(dict);
        }

        public static bool IsSystemInDarkTheme()
        {
            try
            {
                using var key = Registry.CurrentUser.OpenSubKey(PersonalizeKey);
                if (key != null)
                {
                    var val = key.GetValue(AppsUseLightThemeValue);
                    if (val is int intVal)
                    {
                        return intVal == 0; // 0 = Dark, 1 = Light
                    }
                }
            }
            catch
            {
            }
            return false;
        }

        public static void WatchSystemThemeChanges(Action onThemeChanged)
        {
            SystemEvents.UserPreferenceChanged += (s, e) =>
            {
                if (e.Category == UserPreferenceCategory.General || e.Category == UserPreferenceCategory.Color)
                {
                    Application.Current?.Dispatcher?.Invoke(onThemeChanged);
                }
            };
        }
    }
}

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
using System.Text.Json;
using DSA.Core.Models;
using DSA.Core.Settings;
using Xunit;

namespace DSA.Tests
{
    public class SettingsManagerTests
    {
        [Fact]
        public void AppSettings_DefaultValues_AreCorrect()
        {
            var settings = new AppSettings();

            Assert.False(settings.StartWithWindows);
            Assert.Equal("System", settings.ThemeMode);
            Assert.Contains("$Recycle.Bin", settings.ExcludedFolders);
            Assert.Contains("System Volume Information", settings.ExcludedFolders);
            Assert.True(settings.MaxSearchResults >= 10000);
            Assert.True(settings.SearchDebounceMs > 0);
        }

        [Fact]
        public void SettingsSerialization_Roundtrip_WorksCorrectly()
        {
            var settings = new AppSettings
            {
                StartWithWindows = true,
                ThemeMode = "Dark",
                SearchDebounceMs = 50,
                MaxSearchResults = 50000
            };
            settings.ExcludedFolders.Add(@"C:\CustomExcluded");

            string json = JsonSerializer.Serialize(settings, new JsonSerializerOptions { WriteIndented = true });
            var deserialized = JsonSerializer.Deserialize<AppSettings>(json);

            Assert.NotNull(deserialized);
            Assert.True(deserialized.StartWithWindows);
            Assert.Equal("Dark", deserialized.ThemeMode);
            Assert.Equal(50, deserialized.SearchDebounceMs);
            Assert.Equal(50000, deserialized.MaxSearchResults);
            Assert.Contains(@"C:\CustomExcluded", deserialized.ExcludedFolders);
        }

        [Fact]
        public void SettingsManager_LoadAndSave_DoesNotThrow()
        {
            var manager = new SettingsManager();

            // Load 호출 시 예외 없이 인스턴스를 가져오는지 검증
            var settings = manager.Load();
            Assert.NotNull(settings);

            // Save 호출 시 예외 없이 정상 종료되는지 검증
            manager.Save(settings);
        }
    }
}

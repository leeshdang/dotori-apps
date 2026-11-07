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

using System.Globalization;
using System.Windows;
using DSA.Core.Models;
using DSA.Core.Settings;
using DSA.UI.Helpers;
using DSA.UI.ViewModels;
using Xunit;

namespace DSA.Tests
{
    public class ViewModelAndHelperTests
    {
        [Fact]
        public void RelayCommand_ExecutesActionAndChecksCanExecute()
        {
            bool executed = false;
            object? passedParam = null;
            bool canExecute = true;

            var cmd = new RelayCommand(p =>
            {
                executed = true;
                passedParam = p;
            }, _ => canExecute);

            Assert.True(cmd.CanExecute(null));
            cmd.Execute("test_param");

            Assert.True(executed);
            Assert.Equal("test_param", passedParam);

            canExecute = false;
            Assert.False(cmd.CanExecute(null));
        }

        [Fact]
        public void Converters_WorkAccurately()
        {
            // 1. ThemeCheckedConverter
            var themeConv = ThemeCheckedConverter.Instance;
            Assert.Equal(true, themeConv.Convert("Dark", typeof(bool), "Dark", CultureInfo.InvariantCulture));
            Assert.Equal(false, themeConv.Convert("Light", typeof(bool), "Dark", CultureInfo.InvariantCulture));
            Assert.Equal("Dark", themeConv.ConvertBack(true, typeof(string), "Dark", CultureInfo.InvariantCulture));

            // 2. FileIconSymbolConverter
            var iconConv = FileIconSymbolConverter.Instance;
            Assert.Equal("📁", iconConv.Convert(true, typeof(string), null!, CultureInfo.InvariantCulture));
            Assert.Equal("📄", iconConv.Convert(false, typeof(string), null!, CultureInfo.InvariantCulture));

            // 3. BoolToVisibilityConverter
            var boolConv = BoolToVisibilityConverter.Instance;
            Assert.Equal(Visibility.Visible, boolConv.Convert(true, typeof(Visibility), null!, CultureInfo.InvariantCulture));
            Assert.Equal(Visibility.Collapsed, boolConv.Convert(false, typeof(Visibility), null!, CultureInfo.InvariantCulture));
        }

        [Fact]
        public void SettingsViewModel_ExclusionListOperations_WorkCorrectly()
        {
            var settings = new AppSettings();
            var manager = new SettingsManager();
            bool rebuildRequested = false;

            var vm = new SettingsViewModel(manager, settings, () => rebuildRequested = true);

            // 제외 폴더 추가 테스트
            vm.NewExcludedFolder = @"D:\TempFolder";
            vm.AddExcludedFolderCommand.Execute(null);

            Assert.Contains(@"D:\TempFolder", vm.ExcludedFolders);
            Assert.Equal(string.Empty, vm.NewExcludedFolder);

            // 중복 추가 방지 테스트
            vm.NewExcludedFolder = @"D:\TempFolder";
            vm.AddExcludedFolderCommand.Execute(null);
            int count = 0;
            foreach (var item in vm.ExcludedFolders)
            {
                if (item == @"D:\TempFolder") count++;
            }
            Assert.Equal(1, count);

            // 삭제 테스트
            vm.RemoveExcludedFolderCommand.Execute(@"D:\TempFolder");
            Assert.DoesNotContain(@"D:\TempFolder", vm.ExcludedFolders);

            // 기본값 복원 테스트
            vm.ExcludedFolders.Clear();
            Assert.Empty(vm.ExcludedFolders);

            vm.ResetDefaultExcludedCommand.Execute(null);
            Assert.NotEmpty(vm.ExcludedFolders);
            Assert.Contains("$Recycle.Bin", vm.ExcludedFolders);

            // 인덱스 재생성 커맨드 트리거 확인
            vm.RebuildIndexCommand.Execute(null);
            Assert.True(rebuildRequested);
        }
    }
}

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

using Avalonia;
using Avalonia.Controls.ApplicationLifetimes;
using Avalonia.Markup.Xaml;
using DotoriView.Avalonia.ViewModels;
using DotoriView.Avalonia.Views;

namespace DotoriView.Avalonia;

public partial class App : Application
{
    public override void Initialize()
    {
        AvaloniaXamlLoader.Load(this);
    }

    public override void OnFrameworkInitializationCompleted()
    {
        if (ApplicationLifetime is IClassicDesktopStyleApplicationLifetime desktop)
        {
            var vm = new MainViewModel();
            desktop.MainWindow = new MainWindow
            {
                DataContext = vm,
            };

            // 파일 관리자의 "다른 앱으로 열기" 또는 명령줄 인자로 전달된 이미지 열기
            if (desktop.Args != null)
            {
                foreach (var arg in desktop.Args)
                {
                    if (arg.StartsWith("--")) continue;
                    if (vm.OpenPath(arg)) break;
                }
            }
        }

        base.OnFrameworkInitializationCompleted();
    }
}
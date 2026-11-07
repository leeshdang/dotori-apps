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
using System.Windows;
using System.Windows.Input;
using System.Windows.Media;
using DotoriView.ViewModels;

namespace DotoriView;

public partial class MainWindow : Window
{
    private Point _lastPanPoint;
    private bool _isPanning;
    private bool _isFullscreen;
    private WindowState _previousWindowState = WindowState.Normal;
    private WindowStyle _previousWindowStyle = WindowStyle.SingleBorderWindow;
    private ResizeMode _previousResizeMode = ResizeMode.CanResize;

    public MainWindow()
    {
        InitializeComponent();
        try
        {
            var uri = new Uri("pack://application:,,,/Assets/AppIcon.ico", UriKind.RelativeOrAbsolute);
            Icon = System.Windows.Media.Imaging.BitmapFrame.Create(uri);
        }
        catch
        {
            try
            {
                var iconPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "Assets", "AppIcon.ico");
                if (File.Exists(iconPath))
                {
                    Icon = new System.Windows.Media.Imaging.BitmapImage(new Uri(iconPath));
                }
            }
            catch { }
        }

        Loaded += (s, e) =>
        {
            if (DataContext is MainViewModel vm)
            {
                vm.RequestFitToScreen = FitImageToViewport;
                // Windows 실행 파일 인자 (더블클릭 실행 시 이미지 경로 전달)
                var args = Environment.GetCommandLineArgs();
                if (args.Length > 1 && File.Exists(args[1]))
                {
                    vm.LoadFileAndFolderSiblings(args[1]);
                }
                else
                {
                    FitImageToViewport();
                }
            }
        };
    }

    /// <summary>
    /// 순수 이미지 전체화면 모드 토글:
    /// 상/하단 모든 메뉴와 컨트롤을 완전히 가리고 오직 이미지만 화면 전체에 렌더링합니다.
    /// </summary>
    public void ToggleFullscreen()
    {
        _isFullscreen = !_isFullscreen;
        if (_isFullscreen)
        {
            _previousWindowState = WindowState;
            _previousWindowStyle = WindowStyle;
            _previousResizeMode = ResizeMode;

            // 모든 컨트롤 숨김
            RowTitleBar.Height = new GridLength(0);
            RowToolbar.Height = new GridLength(0);
            RowFilmstrip.Height = new GridLength(0);
            RowStatusBar.Height = new GridLength(0);

            TitleBarBorder.Visibility = Visibility.Collapsed;
            MainToolbar.Visibility = Visibility.Collapsed;
            FilmstripBorder.Visibility = Visibility.Collapsed;
            MainStatusBar.Visibility = Visibility.Collapsed;
            FullscreenOverlay.Visibility = Visibility.Visible;

            WindowStyle = WindowStyle.None;
            ResizeMode = ResizeMode.NoResize;
            WindowState = WindowState.Normal;
            WindowState = WindowState.Maximized;

            ViewportScroll.Background = Brushes.Black;
        }
        else
        {
            // 일반 창 모드로 복원
            RowTitleBar.Height = new GridLength(38);
            RowToolbar.Height = new GridLength(42);
            RowFilmstrip.Height = GridLength.Auto;
            RowStatusBar.Height = new GridLength(28);

            TitleBarBorder.Visibility = Visibility.Visible;
            MainToolbar.Visibility = Visibility.Visible;
            FilmstripBorder.Visibility = Visibility.Visible;
            MainStatusBar.Visibility = Visibility.Visible;
            FullscreenOverlay.Visibility = Visibility.Collapsed;

            WindowStyle = _previousWindowStyle;
            ResizeMode = _previousResizeMode;
            WindowState = _previousWindowState;

            ViewportScroll.Background = new SolidColorBrush((Color)ColorConverter.ConvertFromString("#141414"));
        }

        Dispatcher.BeginInvoke(System.Windows.Threading.DispatcherPriority.Loaded, new Action(FitImageToViewport));
    }

    private void Fullscreen_Click(object sender, RoutedEventArgs e)
    {
        ToggleFullscreen();
    }

    private void ExitFullscreen_Click(object sender, RoutedEventArgs e)
    {
        if (_isFullscreen) ToggleFullscreen();
    }

    private void FitImageToViewport()
    {
        if (DataContext is MainViewModel vm && vm.CurrentBitmap != null)
        {
            double vw = ViewportScroll.ViewportWidth > 0 ? ViewportScroll.ViewportWidth : ViewportScroll.ActualWidth;
            double vh = ViewportScroll.ViewportHeight > 0 ? ViewportScroll.ViewportHeight : ViewportScroll.ActualHeight;
            if (vw > 40 && vh > 40)
            {
                double iw = vm.CurrentBitmap.PixelWidth;
                double ih = vm.CurrentBitmap.PixelHeight;
                if (vm.RotationAngle == 90 || vm.RotationAngle == 270)
                {
                    (iw, ih) = (ih, iw);
                }
                double margin = _isFullscreen ? 0 : 32;
                double scale = Math.Min((vw - margin) / iw, (vh - margin) / ih);
                vm.ZoomScale = Math.Clamp(scale, 0.05, 32.0);
                ViewportScroll.ScrollToHorizontalOffset(0);
                ViewportScroll.ScrollToVerticalOffset(0);
            }
        }
    }

    private void Viewport_MouseWheel(object sender, MouseWheelEventArgs e)
    {
        e.Handled = true;
        if (DataContext is MainViewModel vm)
        {
            double delta = e.Delta > 0 ? 1.15 : 0.85;
            vm.ZoomScale = Math.Clamp(vm.ZoomScale * delta, 0.05, 32.0);
        }
    }

    private void Viewport_MouseDown(object sender, MouseButtonEventArgs e)
    {
        if (e.ClickCount == 2)
        {
            ToggleFullscreen();
            e.Handled = true;
            return;
        }

        if (e.LeftButton == MouseButtonState.Pressed && Keyboard.IsKeyDown(Key.Space))
        {
            _isPanning = true;
            _lastPanPoint = e.GetPosition(this);
            Mouse.Capture(this);
            Cursor = Cursors.Hand;
        }
    }

    private void Viewport_MouseMove(object sender, MouseEventArgs e)
    {
        if (_isPanning)
        {
            Point current = e.GetPosition(this);
            double dx = current.X - _lastPanPoint.X;
            double dy = current.Y - _lastPanPoint.Y;

            ViewportScroll.ScrollToHorizontalOffset(ViewportScroll.HorizontalOffset - dx);
            ViewportScroll.ScrollToVerticalOffset(ViewportScroll.VerticalOffset - dy);

            _lastPanPoint = current;
        }
    }

    private void Viewport_MouseUp(object sender, MouseButtonEventArgs e)
    {
        if (_isPanning)
        {
            _isPanning = false;
            Mouse.Capture(null);
            Cursor = Cursors.Arrow;
        }
    }

    /// <summary>
    /// 업계 표준 이미지 뷰어 단축키 (꿀뷰, Windows 사진, IrfanView 호환):
    /// F: 전체화면 / ESC: 전체화면 해제 / '/': 원본 100% / NumPad 탐색 및 패닝
    /// </summary>
    private void Window_KeyDown(object sender, KeyEventArgs e)
    {
        if (DataContext is not MainViewModel vm) return;

        // Ctrl 조합 단축키
        if (Keyboard.Modifiers.HasFlag(ModifierKeys.Control))
        {
            if (e.Key == Key.O)
            {
                vm.OpenFileCommand.Execute(null);
                e.Handled = true;
                return;
            }
            if (e.Key == Key.S)
            {
                vm.SaveImageCommand.Execute(null);
                e.Handled = true;
                return;
            }
            if (e.Key == Key.D0 || e.Key == Key.NumPad0)
            {
                vm.ResetZoomCommand.Execute(null);
                e.Handled = true;
                return;
            }
        }

        switch (e.Key)
        {
            // 1. 전체화면 토글 (F, F11)
            case Key.F:
            case Key.F11:
                ToggleFullscreen();
                e.Handled = true;
                break;

            // 2. 전체화면 종료 또는 슬라이드쇼 정지 (ESC)
            case Key.Escape:
                if (_isFullscreen)
                {
                    ToggleFullscreen();
                }
                else if (vm.IsSlideshowActive)
                {
                    vm.ToggleSlideshowCommand.Execute(null);
                }
                e.Handled = true;
                break;

            // 3. 이미지 원본 크기 100% ('/' 키, 숫자패드 /, 0 키)
            case Key.OemQuestion:
            case Key.Divide:
            case Key.D0:
            case Key.NumPad0:
                vm.ResetZoomCommand.Execute(null);
                e.Handled = true;
                break;

            // 4. 화면 맞춤 (Enter, Multiply '*')
            case Key.Multiply:
            case Key.Enter:
                vm.FitToScreenCommand.Execute(null);
                e.Handled = true;
                break;

            // 5. 다음 이미지 (NumPad 3, PageDown, Right, Space)
            case Key.NumPad3:
            case Key.PageDown:
            case Key.Right:
            case Key.Space:
                vm.NextImageCommand.Execute(null);
                e.Handled = true;
                break;

            // 6. 이전 이미지 (NumPad 9, PageUp, Left, Backspace)
            case Key.NumPad9:
            case Key.PageUp:
            case Key.Left:
            case Key.Back:
                vm.PreviousImageCommand.Execute(null);
                e.Handled = true;
                break;

            // 7. 숫자패드 방향 이동 (4: 좌, 6: 우, 8: 상, 2: 하, 5: 화면맞춤)
            case Key.NumPad4:
                if (ViewportScroll.ScrollableWidth > 10)
                {
                    ViewportScroll.ScrollToHorizontalOffset(Math.Max(0, ViewportScroll.HorizontalOffset - 80));
                }
                else
                {
                    vm.PreviousImageCommand.Execute(null);
                }
                e.Handled = true;
                break;

            case Key.NumPad6:
                if (ViewportScroll.ScrollableWidth > 10)
                {
                    ViewportScroll.ScrollToHorizontalOffset(Math.Min(ViewportScroll.ScrollableWidth, ViewportScroll.HorizontalOffset + 80));
                }
                else
                {
                    vm.NextImageCommand.Execute(null);
                }
                e.Handled = true;
                break;

            case Key.NumPad8:
            case Key.Up:
                if (ViewportScroll.ScrollableHeight > 10)
                {
                    ViewportScroll.ScrollToVerticalOffset(Math.Max(0, ViewportScroll.VerticalOffset - 80));
                }
                e.Handled = true;
                break;

            case Key.NumPad2:
            case Key.Down:
                if (ViewportScroll.ScrollableHeight > 10)
                {
                    ViewportScroll.ScrollToVerticalOffset(Math.Min(ViewportScroll.ScrollableHeight, ViewportScroll.VerticalOffset + 80));
                }
                e.Handled = true;
                break;

            case Key.NumPad5:
                vm.FitToScreenCommand.Execute(null);
                e.Handled = true;
                break;

            // 8. 슬라이드쇼 토글 (F5)
            case Key.F5:
                vm.ToggleSlideshowCommand.Execute(null);
                e.Handled = true;
                break;

            // 9. 줌 확대 (+)
            case Key.Add:
            case Key.OemPlus:
                vm.ZoomInCommand.Execute(null);
                e.Handled = true;
                break;

            // 10. 줌 축소 (-)
            case Key.Subtract:
            case Key.OemMinus:
                vm.ZoomOutCommand.Execute(null);
                e.Handled = true;
                break;

            // 11. 회전 및 반전
            case Key.R:
                vm.RotateRightCommand.Execute(null);
                e.Handled = true;
                break;
            case Key.L:
                vm.RotateLeftCommand.Execute(null);
                e.Handled = true;
                break;
            case Key.H:
                vm.FlipHCommand.Execute(null);
                e.Handled = true;
                break;
            case Key.V:
                vm.FlipVCommand.Execute(null);
                e.Handled = true;
                break;

            // 12. 처음 및 끝 이미지 이동
            case Key.Home:
                if (vm.ImageFiles.Count > 0)
                {
                    vm.SelectedFile = vm.ImageFiles[0];
                }
                e.Handled = true;
                break;
            case Key.End:
                if (vm.ImageFiles.Count > 0)
                {
                    vm.SelectedFile = vm.ImageFiles[^1];
                }
                e.Handled = true;
                break;

            // 13. 섬네일 필름스트립 내리기 / 보기 토글 (T)
            case Key.T:
                vm.ToggleFilmstripCommand.Execute(null);
                e.Handled = true;
                break;
        }
    }

    private void Window_Drop(object sender, DragEventArgs e)
    {
        if (e.Data.GetDataPresent(DataFormats.FileDrop) && DataContext is MainViewModel vm)
        {
            string[]? files = (string[]?)e.Data.GetData(DataFormats.FileDrop);
            if (files != null && files.Length > 0)
            {
                if (files.Length == 1 && File.Exists(files[0]))
                {
                    vm.LoadFileAndFolderSiblings(files[0]);
                }
                else
                {
                    vm.LoadFiles(files);
                }
            }
        }
    }
    private void LanguageMenu_Click(object sender, RoutedEventArgs e)
    {
        if (sender is System.Windows.Controls.MenuItem item && item.Tag is string langCode)
        {
            try
            {
                string configPath = System.IO.Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "Dotori", "dotori_lang.txt");
                System.IO.Directory.CreateDirectory(System.IO.Path.GetDirectoryName(configPath)!);
                System.IO.File.WriteAllText(configPath, langCode);
            }
            catch { }
            string msg = langCode switch
            {
                "en" => "Language changed to English. Please restart the app to apply all texts.",
                "ja" => "言語が日本語に変更されました。完全な適用のためにアプリを再起動してください。",
                "zh" => "语言已更改为简体中文。请重新启动应用程序以完全生效。",
                _ => "언어가 한국어로 변경되었습니다. 변경 사항을 완전히 적용하려면 앱을 다시 시작해 주세요."
            };
            MessageBox.Show(msg, "Dotori Image Viewer", MessageBoxButton.OK, MessageBoxImage.Information);
        }
    }
}

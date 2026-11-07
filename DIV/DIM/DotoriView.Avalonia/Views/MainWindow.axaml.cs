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
using System.Linq;
using Avalonia;
using Avalonia.Controls;
using Avalonia.Input;
using Avalonia.Interactivity;
using Avalonia.Platform.Storage;
using DotoriView.Avalonia.Services;
using DotoriView.Avalonia.ViewModels;

namespace DotoriView.Avalonia.Views;

public partial class MainWindow : Window
{
    private bool _panning;
    private Point _panStart;
    private double _panX0, _panY0;

    public MainWindow()
    {
        InitializeComponent();

        DragDrop.SetAllowDrop(this, true);
        AddHandler(DragDrop.DragOverEvent, OnDragOver);
        AddHandler(DragDrop.DropEvent, OnDrop);

        Viewport.PointerPressed += OnViewportPressed;
        Viewport.PointerMoved += OnViewportMoved;
        Viewport.PointerReleased += (_, _) => _panning = false;
        Viewport.PointerWheelChanged += OnViewportWheel;

        DataContextChanged += OnDataContextChanged;
    }

    private MainViewModel? Vm => DataContext as MainViewModel;

    private void OnDataContextChanged(object? sender, EventArgs e)
    {
        if (DataContext is MainViewModel vm)
        {
            vm.RequestToggleFullscreen += ToggleFullscreen;
            vm.RequestExitApp += Close;
        }
    }

    public void ToggleFullscreen()
    {
        var vm = Vm;
        if (WindowState == WindowState.FullScreen)
        {
            WindowState = WindowState.Normal;
            if (vm != null) vm.IsFullscreen = false;
        }
        else
        {
            WindowState = WindowState.FullScreen;
            if (vm != null) vm.IsFullscreen = true;
        }
    }

    private void OnDragOver(object? sender, DragEventArgs e)
    {
        bool ok = e.Data.Contains(DataFormats.Files) || e.Data.Contains(DataFormats.Text);
        e.DragEffects = ok ? DragDropEffects.Copy : DragDropEffects.None;
        e.Handled = true;
    }

    private void OnDrop(object? sender, DragEventArgs e)
    {
        var vm = Vm;
        if (vm == null) return;

        var candidates = new List<string>();

        var files = e.Data.GetFiles();
        if (files != null)
        {
            foreach (var f in files)
            {
                var local = f.TryGetLocalPath();
                if (!string.IsNullOrEmpty(local)) candidates.Add(local);
            }
        }

        if (candidates.Count == 0 && e.Data.Contains(DataFormats.Text))
        {
            var text = e.Data.GetText();
            if (!string.IsNullOrEmpty(text))
            {
                candidates.AddRange(text.Split(new[] { '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries)
                                        .Where(l => !l.StartsWith("#")));
            }
        }

        foreach (var c in candidates)
        {
            if (vm.OpenPath(c)) break;
        }

        e.Handled = true;
    }

    private async void OnOpenClick(object? sender, RoutedEventArgs e) => await OpenDialogAsync();

    private async System.Threading.Tasks.Task OpenDialogAsync()
    {
        var vm = Vm;
        if (vm == null) return;

        var result = await StorageProvider.OpenFilePickerAsync(new FilePickerOpenOptions
        {
            Title = vm["open_title"],
            AllowMultiple = false,
            FileTypeFilter = new[]
            {
                new FilePickerFileType(vm["images"])
                {
                    Patterns = new[] { "*.png", "*.jpg", "*.jpeg", "*.bmp", "*.webp", "*.gif", "*.ico",
                                       "*.PNG", "*.JPG", "*.JPEG", "*.BMP", "*.WEBP", "*.GIF", "*.ICO" }
                }
            }
        });

        var picked = result.FirstOrDefault()?.TryGetLocalPath();
        if (!string.IsNullOrEmpty(picked)) vm.OpenPath(picked);
    }

    protected override void OnKeyDown(KeyEventArgs e)
    {
        base.OnKeyDown(e);
        var vm = Vm;
        if (vm == null) return;

        // Ctrl 단축키
        if (e.KeyModifiers.HasFlag(KeyModifiers.Control))
        {
            if (e.Key == Key.O)
            {
                _ = OpenDialogAsync();
                e.Handled = true;
                return;
            }
            if (e.Key == Key.W || e.Key == Key.Q)
            {
                Close();
                e.Handled = true;
                return;
            }
            if (e.Key == Key.D0 || e.Key == Key.NumPad0)
            {
                vm.ZoomActual();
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

            // 2. 전체화면 해제, 오버레이 닫기, 또는 슬라이드쇼 정지 (ESC)
            case Key.Escape:
                if (vm.CloseOverlays())
                {
                    e.Handled = true;
                }
                else if (WindowState == WindowState.FullScreen)
                {
                    ToggleFullscreen();
                    e.Handled = true;
                }
                else if (vm.IsSlideshowActive)
                {
                    vm.ToggleSlideshow();
                    e.Handled = true;
                }
                break;

            // 3. 다음 이미지 (Right, Space, PageDown, NumPad3)
            case Key.Right:
            case Key.Space:
            case Key.PageDown:
            case Key.NumPad3:
                vm.NextImage();
                e.Handled = true;
                break;

            // 4. 이전 이미지 (Left, Backspace, PageUp, NumPad9)
            case Key.Left:
            case Key.Back:
            case Key.PageUp:
            case Key.NumPad9:
                vm.PreviousImage();
                e.Handled = true;
                break;

            // 5. 첫 이미지 / 마지막 이미지 (Home, End)
            case Key.Home:
                if (vm.ImageFiles.Count > 0) vm.LoadFile(vm.ImageFiles[0]);
                e.Handled = true;
                break;
            case Key.End:
                if (vm.ImageFiles.Count > 0) vm.LoadFile(vm.ImageFiles[^1]);
                e.Handled = true;
                break;

            // 6. 100% 원본 크기 / 리셋 (0, NumPad0, /, Enter, *)
            case Key.D0:
            case Key.NumPad0:
            case Key.OemQuestion:
            case Key.Divide:
            case Key.Multiply:
            case Key.Enter:
            case Key.NumPad5:
                vm.ZoomActual();
                e.Handled = true;
                break;

            // 7. 확대 (+, =, Add)
            case Key.Add:
            case Key.OemPlus:
            case Key.Up:
            case Key.NumPad8:
                vm.ZoomIn();
                e.Handled = true;
                break;

            // 8. 축소 (-, Subtract)
            case Key.Subtract:
            case Key.OemMinus:
            case Key.Down:
            case Key.NumPad2:
                vm.ZoomOut();
                e.Handled = true;
                break;

            // 9. 회전 (R, L)
            case Key.R:
                vm.RotateRight();
                e.Handled = true;
                break;
            case Key.L:
                vm.RotateLeft();
                e.Handled = true;
                break;

            // 10. 반전 (H, V)
            case Key.H:
                vm.FlipH();
                e.Handled = true;
                break;
            case Key.V:
                vm.FlipV();
                e.Handled = true;
                break;

            // 11. 슬라이드쇼 (F5)
            case Key.F5:
                vm.ToggleSlideshow();
                e.Handled = true;
                break;
        }
    }

    private void OnViewportWheel(object? sender, PointerWheelEventArgs e)
    {
        var vm = Vm;
        if (vm == null || vm.CurrentBitmap == null) return;
        if (e.Delta.Y > 0) vm.ZoomIn(); else if (e.Delta.Y < 0) vm.ZoomOut();
        e.Handled = true;
    }

    private void OnViewportPressed(object? sender, PointerPressedEventArgs e)
    {
        var vm = Vm;
        if (vm == null || vm.CurrentBitmap == null) return;

        // 더블 클릭 시 전체화면 토글
        if (e.ClickCount >= 2)
        {
            ToggleFullscreen();
            e.Handled = true;
            return;
        }

        if (!e.GetCurrentPoint(Viewport).Properties.IsLeftButtonPressed) return;
        _panning = true;
        _panStart = e.GetPosition(Viewport);
        _panX0 = vm.PanX;
        _panY0 = vm.PanY;
    }

    private void OnViewportMoved(object? sender, PointerEventArgs e)
    {
        var vm = Vm;
        if (!_panning || vm == null) return;
        var p = e.GetPosition(Viewport);
        vm.PanX = _panX0 + (p.X - _panStart.X);
        vm.PanY = _panY0 + (p.Y - _panStart.Y);
    }
}
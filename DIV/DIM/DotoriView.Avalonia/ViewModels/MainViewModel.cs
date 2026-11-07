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
using System.IO;
using System.Linq;
using Avalonia;
using Avalonia.Media.Imaging;
using Avalonia.Styling;
using Avalonia.Threading;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using DotoriView.Avalonia.Services;

namespace DotoriView.Avalonia.ViewModels;

public partial class MainViewModel : ObservableObject
{
    private readonly DispatcherTimer _slideshowTimer;

    private static readonly HashSet<string> ImageExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".jpg", ".jpeg", ".png", ".bmp", ".webp", ".gif", ".ico"
    };

    [ObservableProperty]
    private Bitmap? _currentBitmap;

    [ObservableProperty]
    private string _currentFilePath = string.Empty;

    [ObservableProperty]
    [NotifyPropertyChangedFor(nameof(DisplayFileName))]
    private string _currentFileName = string.Empty;

    [ObservableProperty]
    private string _imageDimensions = "0 x 0 px";

    [ObservableProperty]
    [NotifyPropertyChangedFor(nameof(ZoomLabelText))]
    [NotifyPropertyChangedFor(nameof(ZoomPercentageText))]
    private double _zoomScale = 1.0;

    [ObservableProperty]
    [NotifyPropertyChangedFor(nameof(FlipScaleX))]
    private bool _isFlippedH;

    [ObservableProperty]
    [NotifyPropertyChangedFor(nameof(FlipScaleY))]
    private bool _isFlippedV;

    [ObservableProperty]
    private double _rotationAngle;

    [ObservableProperty]
    private double _panX;

    [ObservableProperty]
    private double _panY;

    [ObservableProperty]
    [NotifyPropertyChangedFor(nameof(SlideshowButtonText))]
    private bool _isSlideshowActive;

    [ObservableProperty]
    private bool _isDarkMode = true;

    [ObservableProperty]
    private bool _isMenuOpen;

    [ObservableProperty]
    private bool _isTermsOpen;

    [ObservableProperty]
    private bool _isAboutOpen;

    [ObservableProperty]
    private bool _isFullscreen;

    [ObservableProperty]
    private string _currentLanguage = L10n.LoadSavedOrSystem();

    public ObservableCollection<string> ImageFiles { get; } = new();

    /// <summary>동적 타임스탬프 버전 (DIV-YYYYMMDD_HHMM)</summary>
    public string AppVersion => DotoriVersion.Value;

    /// <summary>XAML 에서 {Binding [key]} 로 현재 언어 문자열 바인딩</summary>
    public string this[string key] => L10n.Get(key, CurrentLanguage);

    public string DisplayFileName =>
        string.IsNullOrEmpty(CurrentFileName) ? this["no_file"] : CurrentFileName;

    public double FlipScaleX => IsFlippedH ? -1.0 : 1.0;
    public double FlipScaleY => IsFlippedV ? -1.0 : 1.0;

    public string ZoomPercentageText => $"{(int)Math.Round(ZoomScale * 100)}%";
    public string ZoomLabelText => $"{this["zoom_label"]}: {ZoomPercentageText}";
    public string SlideshowButtonText => IsSlideshowActive ? this["slide_stop"] : this["slideshow"];

    public string CurrentIndexText
    {
        get
        {
            if (ImageFiles.Count == 0) return "0/0";
            int idx = string.IsNullOrEmpty(CurrentFilePath) ? -1 : ImageFiles.IndexOf(CurrentFilePath);
            if (idx < 0) idx = 0;
            return $"{idx + 1}/{ImageFiles.Count}";
        }
    }

    public string ListLabelText => $"{this["list_label"]}: {CurrentIndexText}";

    /// <summary>뷰(창)에서 전체화면 및 종료 액션을 수행할 수 있는 이벤트</summary>
    public event Action? RequestToggleFullscreen;
    public event Action? RequestExitApp;

    public MainViewModel()
    {
        _slideshowTimer = new DispatcherTimer
        {
            Interval = TimeSpan.FromSeconds(3)
        };
        _slideshowTimer.Tick += (s, e) => NextImage();
    }

    public bool OpenPath(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return false;

        string path = raw.Trim().Trim('"');
        if (path.StartsWith("file://", StringComparison.OrdinalIgnoreCase))
        {
            try { path = new Uri(path).LocalPath; } catch { return false; }
        }

        if (Directory.Exists(path))
        {
            LoadFolder(path, null);
            return CurrentBitmap != null;
        }

        if (!File.Exists(path)) return false;
        return LoadFile(path);
    }

    public bool LoadFile(string path)
    {
        if (!File.Exists(path)) return false;

        var bmp = FastImageLoader.LoadImage(path);
        if (bmp == null)
        {
            CurrentFileName = $"{this["load_fail"]}: {Path.GetFileName(path)}";
            return false;
        }

        CurrentBitmap?.Dispose();
        CurrentBitmap = bmp;
        CurrentFilePath = path;
        CurrentFileName = Path.GetFileName(path);
        ImageDimensions = $"{bmp.PixelSize.Width} x {bmp.PixelSize.Height} px";
        ZoomScale = 1.0;
        RotationAngle = 0;
        IsFlippedH = false;
        IsFlippedV = false;
        PanX = 0;
        PanY = 0;

        if (!ImageFiles.Contains(path))
        {
            string? dir = Path.GetDirectoryName(path);
            if (!string.IsNullOrEmpty(dir) && Directory.Exists(dir))
                LoadFolder(dir, path);
        }

        RaiseTextsChanged();
        return true;
    }

    public void LoadFolder(string folderPath, string? selectedFile = null)
    {
        ImageFiles.Clear();

        try
        {
            var files = Directory.EnumerateFiles(folderPath)
                .Where(f => ImageExtensions.Contains(Path.GetExtension(f)))
                .OrderBy(f => f, StringComparer.OrdinalIgnoreCase)
                .ToList();

            foreach (var f in files)
                ImageFiles.Add(f);

            if (selectedFile != null && ImageFiles.Contains(selectedFile))
            {
                CurrentFilePath = selectedFile;
            }
            else if (ImageFiles.Count > 0 && CurrentBitmap == null)
            {
                LoadFile(ImageFiles[0]);
            }
        }
        catch { }

        RaiseTextsChanged();
    }

    private void RaiseTextsChanged()
    {
        OnPropertyChanged(nameof(CurrentIndexText));
        OnPropertyChanged(nameof(ListLabelText));
        OnPropertyChanged(nameof(DisplayFileName));
    }

    [RelayCommand]
    public void NextImage()
    {
        if (ImageFiles.Count == 0) return;
        int idx = ImageFiles.IndexOf(CurrentFilePath);
        idx = (idx + 1) % ImageFiles.Count;
        LoadFile(ImageFiles[idx]);
    }

    [RelayCommand]
    public void PreviousImage()
    {
        if (ImageFiles.Count == 0) return;
        int idx = ImageFiles.IndexOf(CurrentFilePath);
        idx = (idx - 1 + ImageFiles.Count) % ImageFiles.Count;
        LoadFile(ImageFiles[idx]);
    }

    [RelayCommand]
    public void ZoomIn() => ZoomScale = Math.Min(16.0, ZoomScale * 1.25);

    [RelayCommand]
    public void ZoomOut() => ZoomScale = Math.Max(0.05, ZoomScale / 1.25);

    [RelayCommand]
    public void ZoomActual()
    {
        ZoomScale = 1.0;
        PanX = 0;
        PanY = 0;
    }

    [RelayCommand]
    public void RotateRight()
    {
        RotationAngle = (RotationAngle + 90) % 360;
        PanX = 0;
        PanY = 0;
    }

    [RelayCommand]
    public void RotateLeft()
    {
        RotationAngle = (RotationAngle - 90 + 360) % 360;
        PanX = 0;
        PanY = 0;
    }

    [RelayCommand]
    public void FlipH() => IsFlippedH = !IsFlippedH;

    [RelayCommand]
    public void FlipV() => IsFlippedV = !IsFlippedV;

    [RelayCommand]
    public void ToggleSlideshow()
    {
        IsSlideshowActive = !IsSlideshowActive;
        if (IsSlideshowActive)
            _slideshowTimer.Start();
        else
            _slideshowTimer.Stop();
    }

    [RelayCommand]
    public void ToggleFullscreen()
    {
        RequestToggleFullscreen?.Invoke();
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

    // dotori-menu_instruction.md 6대 메뉴 커맨드
    [RelayCommand]
    public void OpenOfficialSite()
    {
        IsMenuOpen = false;
        UrlLauncher.Open("https://dotoritools.com");
    }

    [RelayCommand]
    public void OpenCelebMyPet()
    {
        IsMenuOpen = false;
        UrlLauncher.Open("https://celebmypet.com");
    }

    [RelayCommand]
    public void OpenBugReport()
    {
        IsMenuOpen = false;
        UrlLauncher.Open("https://dotoritools.com");
    }

    [RelayCommand]
    public void OpenTerms()
    {
        IsMenuOpen = false;
        IsAboutOpen = false;
        IsTermsOpen = true;
    }

    [RelayCommand]
    public void CloseTerms() => IsTermsOpen = false;

    [RelayCommand]
    public void OpenAbout()
    {
        IsMenuOpen = false;
        IsTermsOpen = false;
        IsAboutOpen = true;
    }

    [RelayCommand]
    public void CloseAbout() => IsAboutOpen = false;

    [RelayCommand]
    public void ExitApp()
    {
        IsMenuOpen = false;
        RequestExitApp?.Invoke();
    }

    [RelayCommand]
    public void ChangeLanguage(string lang)
    {
        if (Array.IndexOf(L10n.Supported, lang) < 0) return;
        CurrentLanguage = lang;
        L10n.Save(lang);
        IsMenuOpen = false;
        OnPropertyChanged(string.Empty);
    }

    public bool CloseOverlays()
    {
        bool any = IsMenuOpen || IsTermsOpen || IsAboutOpen;
        IsMenuOpen = IsTermsOpen = IsAboutOpen = false;
        return any;
    }
}
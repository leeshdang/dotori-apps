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
using System.ComponentModel;
using System.IO;
using System.Runtime.CompilerServices;
using System.Windows;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Threading;
using DotoriView.Services;

namespace DotoriView.ViewModels;

/// <summary>
/// 외부 패키지(CommunityToolkit 등) 없이 순수 .NET 8 BCL로 구현된 ICommand
/// 외부 라이브러리 종속성이 전혀 없어 빌드 에러가 발생하지 않습니다.
/// </summary>
public class RelayCommand : ICommand
{
    private readonly Action _execute;
    private readonly Func<bool>? _canExecute;

    public RelayCommand(Action execute, Func<bool>? canExecute = null)
    {
        _execute = execute ?? throw new ArgumentNullException(nameof(execute));
        _canExecute = canExecute;
    }

    public event EventHandler? CanExecuteChanged
    {
        add => CommandManager.RequerySuggested += value;
        remove => CommandManager.RequerySuggested -= value;
    }

    public bool CanExecute(object? parameter) => _canExecute?.Invoke() ?? true;
    public void Execute(object? parameter) => _execute();
}

public class MainViewModel : INotifyPropertyChanged
{
    public event PropertyChangedEventHandler? PropertyChanged;
    protected void OnPropertyChanged([CallerMemberName] string? name = null)
        => PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));

    private readonly DispatcherTimer _slideshowTimer;
    private BitmapSource? _rawBitmap;
    private BitmapSource? _currentBitmap;
    private string _currentFilePath = string.Empty;
    private string _currentFileName = string.Empty;
    private string _imageDimensions = "0 x 0 px";
    private double _zoomScale = 1.0;
    private bool _isFlippedH;
    private bool _isFlippedV;
    private double _rotationAngle = 0;
    private bool _isSlideshowActive;
    private string? _selectedFile;

    public Action? RequestFitToScreen { get; set; }

    public ObservableCollection<string> ImageFiles { get; } = new();

    public BitmapSource? CurrentBitmap
    {
        get => _currentBitmap;
        set { _currentBitmap = value; OnPropertyChanged(); }
    }

    public string CurrentFilePath
    {
        get => _currentFilePath;
        set { _currentFilePath = value; OnPropertyChanged(); }
    }

    public string CurrentFileName
    {
        get => _currentFileName;
        set { _currentFileName = value; OnPropertyChanged(); }
    }

    public string ImageDimensions
    {
        get => _imageDimensions;
        set { _imageDimensions = value; OnPropertyChanged(); }
    }

    public double ZoomScale
    {
        get => _zoomScale;
        set 
        { 
            _zoomScale = Math.Clamp(value, 0.05, 32.0); 
            OnPropertyChanged(); 
            OnPropertyChanged(nameof(ZoomPercentageText)); 
        }
    }

    public bool IsFlippedH
    {
        get => _isFlippedH;
        set 
        { 
            _isFlippedH = value; 
            OnPropertyChanged(); 
            UpdateTransformedBitmap();
        }
    }

    public bool IsFlippedV
    {
        get => _isFlippedV;
        set 
        { 
            _isFlippedV = value; 
            OnPropertyChanged(); 
            UpdateTransformedBitmap();
        }
    }

    public string ZoomPercentageText => $"{(int)(_zoomScale * 100)}%";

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

    public double RotationAngle
    {
        get => _rotationAngle;
        set { _rotationAngle = value; OnPropertyChanged(); }
    }

    public bool IsSlideshowActive
    {
        get => _isSlideshowActive;
        set 
        { 
            _isSlideshowActive = value; 
            OnPropertyChanged();
            OnPropertyChanged(nameof(SlideshowButtonText));
            OnPropertyChanged(nameof(SlideshowColor));
            OnPropertyChanged(nameof(SlideshowTooltipText));
        }
    }

    public string SlideshowButtonText => _isSlideshowActive ? "정지" : "슬라이드쇼";
    public string SlideshowColor => _isSlideshowActive ? "#EF4444" : "#10B981";
    public string SlideshowTooltipText => _isSlideshowActive ? "슬라이드쇼 일시정지 (F5 / ESC / Space)" : "슬라이드쇼 시작 (F5 / 3초 간격)";

    public string? SelectedFile
    {
        get => _selectedFile;
        set 
        { 
            _selectedFile = value; 
            OnPropertyChanged();
            if (!string.IsNullOrEmpty(value)) LoadImage(value);
        }
    }

    public ICommand OpenFileCommand { get; }
    public ICommand OpenFolderCommand { get; }
    public ICommand NextImageCommand { get; }
    public ICommand PreviousImageCommand { get; }
    public ICommand RotateRightCommand { get; }
    public ICommand RotateLeftCommand { get; }
    public ICommand FlipHCommand { get; }
    public ICommand FlipVCommand { get; }
    public ICommand ZoomInCommand { get; }
    public ICommand ZoomOutCommand { get; }
    public ICommand ResetZoomCommand { get; }
    public ICommand FitToScreenCommand { get; }
    public ICommand ToggleSlideshowCommand { get; }
    public ICommand SaveImageCommand { get; }
    public ICommand ToggleFilmstripCommand { get; }
    public ICommand ShowAboutCommand { get; }
    public ICommand RegisterAssociationCommand { get; }

    private bool _isFilmstripVisible = true;
    public bool IsFilmstripVisible
    {
        get => _isFilmstripVisible;
        set 
        { 
            _isFilmstripVisible = value; 
            OnPropertyChanged();
            OnPropertyChanged(nameof(FilmstripVisibility));
            OnPropertyChanged(nameof(CollapsedFilmstripVisibility));
        }
    }

    public System.Windows.Visibility FilmstripVisibility => _isFilmstripVisible ? System.Windows.Visibility.Visible : System.Windows.Visibility.Collapsed;
    public System.Windows.Visibility CollapsedFilmstripVisibility => _isFilmstripVisible ? System.Windows.Visibility.Collapsed : System.Windows.Visibility.Visible;

    public MainViewModel()
    {
        OpenFileCommand = new RelayCommand(OpenFile);
        OpenFolderCommand = new RelayCommand(OpenFolder);
        NextImageCommand = new RelayCommand(NextImage);
        PreviousImageCommand = new RelayCommand(PreviousImage);
        RotateRightCommand = new RelayCommand(() => RotationAngle = (RotationAngle + 90) % 360);
        RotateLeftCommand = new RelayCommand(() => RotationAngle = (RotationAngle - 90 + 360) % 360);
        FlipHCommand = new RelayCommand(() => IsFlippedH = !IsFlippedH);
        FlipVCommand = new RelayCommand(() => IsFlippedV = !IsFlippedV);
        ZoomInCommand = new RelayCommand(() => ZoomScale = Math.Clamp(ZoomScale * 1.25, 0.05, 32.0));
        ZoomOutCommand = new RelayCommand(() => ZoomScale = Math.Clamp(ZoomScale / 1.25, 0.05, 32.0));
        ResetZoomCommand = new RelayCommand(() => ZoomScale = 1.0);
        FitToScreenCommand = new RelayCommand(() => {
            if (RequestFitToScreen != null) RequestFitToScreen();
            else ZoomScale = 1.0;
        });
        ToggleSlideshowCommand = new RelayCommand(ToggleSlideshow);
        SaveImageCommand = new RelayCommand(SaveImage);
        ToggleFilmstripCommand = new RelayCommand(() => IsFilmstripVisible = !IsFilmstripVisible);
        ShowAboutCommand = new RelayCommand(ShowAbout);
        RegisterAssociationCommand = new RelayCommand(RegisterFileAssociations);

        _slideshowTimer = new DispatcherTimer { Interval = TimeSpan.FromSeconds(3) };
        _slideshowTimer.Tick += (s, e) => NextImage();

        // 앱 실행 시 백그라운드로 윈도우 우클릭 메뉴 및 연결 프로그램 자동 등록
        TryAutoRegisterAssociationQuietly();
    }

    public void OpenFile()
    {
        var dlg = new Microsoft.Win32.OpenFileDialog
        {
            Filter = "이미지 파일|*.jpg;*.jpeg;*.png;*.webp;*.bmp;*.gif;*.ico;*.svg;*.avif|모든 파일|*.*",
            Multiselect = true
        };

        if (dlg.ShowDialog() == true)
        {
            if (dlg.FileNames.Length == 1)
            {
                // 단일 파일 선택 시 해당 폴더의 모든 이미지를 자동 스캔하여 다음/이전/슬라이드쇼 가능하도록 구성
                LoadFileAndFolderSiblings(dlg.FileName);
            }
            else
            {
                LoadFiles(dlg.FileNames);
            }
        }
    }

    /// <summary>
    /// 파일 1개가 열렸을 때 같은 폴더 내의 모든 이미지를 알파벳 순으로 자동 목록화
    /// (꿀뷰, Windows 사진 앱과 동일한 프로급 편의 기능)
    /// </summary>
    public void LoadFileAndFolderSiblings(string filePath)
    {
        if (!File.Exists(filePath)) return;

        // 1. 선택된 현재 이미지를 지연 없이 즉시 화면에 렌더링 (0ms 딜레이, 응답 없음 원천 방지)
        LoadImage(filePath);

        // 2. 현재 파일을 단독 아이템으로 먼저 등록
        ImageFiles.Clear();
        ImageFiles.Add(filePath);
        _selectedFile = filePath;
        OnPropertyChanged(nameof(SelectedFile));
        OnPropertyChanged(nameof(CurrentIndexText));

        string? folder = Path.GetDirectoryName(filePath);
        if (string.IsNullOrEmpty(folder) || !Directory.Exists(folder)) return;

        // 3. 다운로드 폴더 등 수천 개 파일이 있는 대용량 디렉터리에서도 UI 프리징이 없도록 백그라운드 비동기 스캔
        Task.Run(() =>
        {
            try
            {
                // 표준 WIC 지원 포맷만 엄선 (크래시 유발하는 .svg, .avif, .crdownload, .tmp 등 비표준 파일 배제)
                var allowedExts = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
                {
                    ".jpg", ".jpeg", ".png", ".bmp", ".gif", ".ico"
                };

                var dirInfo = new DirectoryInfo(folder);
                var validFiles = new List<string>();

                foreach (var fi in dirInfo.EnumerateFiles("*.*", SearchOption.TopDirectoryOnly))
                {
                    if (allowedExts.Contains(fi.Extension) && fi.Length > 0)
                    {
                        validFiles.Add(fi.FullName);
                    }
                }

                validFiles.Sort(StringComparer.OrdinalIgnoreCase);

                // UI 스레드에 비동기 반영
                System.Windows.Application.Current?.Dispatcher.BeginInvoke(() =>
                {
                    try
                    {
                        ImageFiles.Clear();
                        foreach (var vf in validFiles) ImageFiles.Add(vf);

                        _selectedFile = filePath;
                        OnPropertyChanged(nameof(SelectedFile));
                        OnPropertyChanged(nameof(CurrentIndexText));
                    }
                    catch { }
                }, System.Windows.Threading.DispatcherPriority.Background);
            }
            catch { }
        });
    }

    public void OpenFolder()
    {
        var dlg = new Microsoft.Win32.OpenFileDialog
        {
            ValidateNames = false,
            CheckFileExists = false,
            CheckPathExists = true,
            FileName = "폴더를 선택하고 열기를 누르세요"
        };
        if (dlg.ShowDialog() == true)
        {
            string? folder = Path.GetDirectoryName(dlg.FileName);
            if (!string.IsNullOrEmpty(folder) && Directory.Exists(folder))
            {
                var files = Directory.GetFiles(folder, "*.*", SearchOption.TopDirectoryOnly);
                LoadFiles(files);
            }
        }
    }

    public void LoadFiles(string[] paths)
    {
        ImageFiles.Clear();
        foreach (var p in paths)
        {
            string ext = Path.GetExtension(p).ToLowerInvariant();
            if (ext is ".jpg" or ".jpeg" or ".png" or ".webp" or ".bmp" or ".gif" or ".ico" or ".svg" or ".avif")
            {
                ImageFiles.Add(p);
            }
        }

        if (ImageFiles.Count > 0)
        {
            SelectedFile = ImageFiles[0];
        }
        OnPropertyChanged(nameof(CurrentIndexText));
    }

    private void LoadImage(string path)
    {
        if (!File.Exists(path)) return;

        try
        {
            _rawBitmap = FastImageLoader.LoadHardwareOptimized(path);
            CurrentFilePath = path;
            CurrentFileName = Path.GetFileName(path);
            _selectedFile = path;
            _isFlippedH = false;
            _isFlippedV = false;
            _rotationAngle = 0;

            OnPropertyChanged(nameof(SelectedFile));
            OnPropertyChanged(nameof(CurrentIndexText));
            OnPropertyChanged(nameof(RotationAngle));

            if (_rawBitmap != null)
            {
                ImageDimensions = $"{_rawBitmap.PixelWidth} x {_rawBitmap.PixelHeight} px";
                UpdateTransformedBitmap();
                RequestFitToScreen?.Invoke();
            }
        }
        catch { }
    }

    /// <summary>
    /// WIC GPU 하드웨어 가속 기반 제로-오프셋 대칭 반전:
    /// XAML RenderTransform의 좌표계 쏠림 및 Y축 이동 버그를 근본적으로 방지하여
    /// 제자리에서 오차 0픽셀로 정확히 반전됩니다.
    /// </summary>
    private void UpdateTransformedBitmap()
    {
        if (_rawBitmap == null)
        {
            CurrentBitmap = null;
            return;
        }

        if (!_isFlippedH && !_isFlippedV)
        {
            CurrentBitmap = _rawBitmap;
            return;
        }

        try
        {
            var tb = new TransformedBitmap();
            tb.BeginInit();
            tb.Source = _rawBitmap;
            var tg = new TransformGroup();
            if (_isFlippedH) tg.Children.Add(new ScaleTransform(-1, 1));
            if (_isFlippedV) tg.Children.Add(new ScaleTransform(1, -1));
            tb.Transform = tg;
            tb.EndInit();
            tb.Freeze();
            CurrentBitmap = tb;
        }
        catch
        {
            CurrentBitmap = _rawBitmap;
        }
    }

    public void NextImage()
    {
        if (ImageFiles.Count == 0) return;
        int idx = string.IsNullOrEmpty(CurrentFilePath) ? -1 : ImageFiles.IndexOf(CurrentFilePath);
        if (idx < 0) idx = 0;
        int next = (idx + 1) % ImageFiles.Count;
        SelectedFile = ImageFiles[next];
        OnPropertyChanged(nameof(CurrentIndexText));
    }

    public void PreviousImage()
    {
        if (ImageFiles.Count == 0) return;
        int idx = string.IsNullOrEmpty(CurrentFilePath) ? -1 : ImageFiles.IndexOf(CurrentFilePath);
        if (idx < 0) idx = 0;
        int prev = (idx - 1 + ImageFiles.Count) % ImageFiles.Count;
        SelectedFile = ImageFiles[prev];
        OnPropertyChanged(nameof(CurrentIndexText));
    }

    public void ToggleSlideshow()
    {
        IsSlideshowActive = !IsSlideshowActive;
        if (IsSlideshowActive)
        {
            _slideshowTimer.Start();
        }
        else
        {
            _slideshowTimer.Stop();
        }
    }

    public void SaveImage()
    {
        if (CurrentBitmap == null) return;
        var dlg = new Microsoft.Win32.SaveFileDialog
        {
            Filter = "PNG 파일|*.png|JPEG 파일|*.jpg|BMP 파일|*.bmp",
            FileName = "내보내기_" + CurrentFileName
        };
        if (dlg.ShowDialog() == true)
        {
            using var stream = new FileStream(dlg.FileName, FileMode.Create);
            BitmapEncoder encoder = dlg.FileName.EndsWith(".jpg", StringComparison.OrdinalIgnoreCase) 
                ? new JpegBitmapEncoder() 
                : new PngBitmapEncoder();

            BitmapSource exportSource = CurrentBitmap;
            if (RotationAngle != 0)
            {
                var tb = new TransformedBitmap();
                tb.BeginInit();
                tb.Source = CurrentBitmap;
                tb.Transform = new RotateTransform(RotationAngle);
                tb.EndInit();
                tb.Freeze();
                exportSource = tb;
            }

            encoder.Frames.Add(BitmapFrame.Create(exportSource));
            encoder.Save(stream);
        }
    }

    public void ShowAbout()
    {
        string buildVersion = "dotori_iv_20261010_1530";
        string nl = Environment.NewLine;
        string msg = "[도토리 이미지 뷰어 (Dotori Image Viewer)]" + nl + nl +
                     "• 버전: " + buildVersion + nl +
                     "• 공식 사이트: celebmypet.com" + nl +
                     "• 패밀리 서비스: dotoritools.com" + nl + nl +
                     "초고속 GPU 가속 WIC 엔진 기반 초경량 미디어 뷰어입니다." + nl +
                     "웹사이트를 방문하시겠습니까?";

        var result = System.Windows.MessageBox.Show(
            msg, 
            "About Dotori Image Viewer", 
            System.Windows.MessageBoxButton.YesNo, 
            System.Windows.MessageBoxImage.Information);

        if (result == System.Windows.MessageBoxResult.Yes)
        {
            try
            {
                System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo
                {
                    FileName = "https://dotoritools.com",
                    UseShellExecute = true
                });
            }
            catch { }
        }
    }

    private static void TryAutoRegisterAssociationQuietly()
    {
        try
        {
            DoRegisterAssociation(false);
        }
        catch { }
    }

    public void RegisterFileAssociations()
    {
        try
        {
            DoRegisterAssociation(true);
        }
        catch (Exception ex)
        {
            System.Windows.MessageBox.Show("연결 프로그램 등록 중 오류가 발생했습니다: " + ex.Message, "안내", System.Windows.MessageBoxButton.OK, System.Windows.MessageBoxImage.Warning);
        }
    }

    private static void DoRegisterAssociation(bool showSuccessDialog)
    {
        string? exePath = Environment.ProcessPath;
        if (string.IsNullOrEmpty(exePath) || !File.Exists(exePath))
        {
            exePath = System.Diagnostics.Process.GetCurrentProcess().MainModule?.FileName;
        }
        if (string.IsNullOrEmpty(exePath) || !File.Exists(exePath)) return;

        // 따옴표 문자((char)34)를 안전하게 생성하여 모든 환경에서 문자열 해석 오류 방지
        string q = ((char)34).ToString();
        string quotedExe = q + exePath + q;
        string quotedExeWithArg = quotedExe + " " + q + "%1" + q;
        string iconVal = quotedExe + ",0";

        // 1. 마우스 우클릭 시 컨텍스트 메뉴 '도토리 이미지 뷰어로 보기'
        using (var key = Microsoft.Win32.Registry.CurrentUser.CreateSubKey(@"Software\Classes\SystemFileAssociations\image\shell\DotoriView"))
        {
            if (key != null)
            {
                key.SetValue("", "도토리 이미지 뷰어로 보기 (&D)");
                key.SetValue("Icon", iconVal);
                using var cmdKey = key.CreateSubKey("command");
                cmdKey?.SetValue("", quotedExeWithArg);
            }
        }

        // 2. Windows '연결 프로그램' (Open With) 애플리케이션 등록
        using (var appKey = Microsoft.Win32.Registry.CurrentUser.CreateSubKey(@"Software\Classes\Applications\DotoriImageViewer.exe"))
        {
            if (appKey != null)
            {
                appKey.SetValue("FriendlyAppName", "도토리 이미지 뷰어 (Dotori Image Viewer)");
                using var cmdKey = appKey.CreateSubKey(@"shell\open\command");
                cmdKey?.SetValue("", quotedExeWithArg);

                using var suppKey = appKey.CreateSubKey("SupportedTypes");
                string[] exts = { ".jpg", ".jpeg", ".png", ".webp", ".bmp", ".gif", ".ico", ".svg", ".avif", ".heic" };
                foreach (var ext in exts)
                {
                    suppKey?.SetValue(ext, "");
                }
            }
        }

        // 3. ProgID 및 확장자 OpenWithProgids
        using (var progId = Microsoft.Win32.Registry.CurrentUser.CreateSubKey(@"Software\Classes\DotoriImageViewer.Image"))
        {
            if (progId != null)
            {
                progId.SetValue("", "도토리 이미지 파일");
                using var defIcon = progId.CreateSubKey("DefaultIcon");
                defIcon?.SetValue("", iconVal);
                using var openCmd = progId.CreateSubKey(@"shell\open\command");
                openCmd?.SetValue("", quotedExeWithArg);
            }
        }

        string[] targetExts = { ".jpg", ".jpeg", ".png", ".webp", ".bmp", ".gif", ".ico", ".svg", ".avif", ".heic" };
        foreach (var ext in targetExts)
        {
            using var extKey = Microsoft.Win32.Registry.CurrentUser.CreateSubKey(@"Software\Classes\" + ext + @"\OpenWithProgids");
            extKey?.SetValue("DotoriImageViewer.Image", "");
        }

        // 4. 윈도우 셸 캐시 즉시 새로고침 (재부팅 없이 탐색기에 바로 반영)
        try
        {
            SafeNotifyShell();
        }
        catch { }

        if (showSuccessDialog)
        {
            System.Windows.MessageBox.Show("마우스 우클릭 메뉴 및 Windows [연결 프로그램]에 도토리 뷰어가 정상 등록되었습니다!", "등록 완료", System.Windows.MessageBoxButton.OK, System.Windows.MessageBoxImage.Information);
        }
    }

    [System.Runtime.InteropServices.DllImport("shell32.dll")]
    private static extern void SHChangeNotify(int eventId, int flags, IntPtr item1, IntPtr item2);

    private static void SafeNotifyShell()
    {
        SHChangeNotify(0x08000000, 0, IntPtr.Zero, IntPtr.Zero);
    }
}
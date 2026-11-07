; Inno Setup Script for Dotori Image Viewer
; 일반 사용자가 더블 클릭하면 자동으로 바탕화면 아이콘, 시작메뉴, 이미지 확장자(.jpg, .png 등)를 등록하는 인스톨러

[Setup]
AppName=Dotori Image Viewer (도토리 이미지 뷰어)
AppVersion=1.0.0
DefaultDirName={autopf}\DotoriImageViewer
DefaultGroupName=Dotori Image Viewer
OutputDir=dist\installer
OutputBaseFilename=DotoriImageViewer_Setup
Compression=lzma2
SolidCompression=yes
ArchitecturesInstallIn64BitMode=x64
PrivilegesRequired=lowest
DisableProgramGroupPage=yes
ShowLanguageDialog=yes
ChangesAssociations=yes
SetupIconFile=DotoriView\Assets\AppIcon.ico
UninstallDisplayIcon={app}\DotoriImageViewer.exe

[Languages]
Name: "korean"; MessagesFile: "compiler:Languages\Korean.isl"
Name: "english"; MessagesFile: "compiler:Default.isl"
Name: "japanese"; MessagesFile: "compiler:Languages\Japanese.isl"
Name: "chinesesimplified"; MessagesFile: "ChineseSimplified.isl"

[CustomMessages]
korean.ContextMenuTask=이미지 파일 마우스 우클릭 시 [도토리 뷰어로 보기] 및 [연결 프로그램]에 등록
korean.ContextMenuGroup=파일 연결 옵션:
english.ContextMenuTask=Add [View with Dotori Viewer] to the image right-click menu and Open With list
english.ContextMenuGroup=File association options:
japanese.ContextMenuTask=画像ファイルの右クリックメニューと[プログラムから開く]に登録する
japanese.ContextMenuGroup=ファイル関連付けオプション:
chinesesimplified.ContextMenuTask=在图片文件右键菜单和"打开方式"中注册
chinesesimplified.ContextMenuGroup=文件关联选项:

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked
Name: "contextmenu"; Description: "{cm:ContextMenuTask}"; GroupDescription: "{cm:ContextMenuGroup}"; Flags: checkedonce

[Files]
Source: "dist\DotoriImageViewer.exe"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\Dotori Image Viewer"; Filename: "{app}\DotoriImageViewer.exe"
Name: "{autodesktop}\Dotori Image Viewer"; Filename: "{app}\DotoriImageViewer.exe"; Tasks: desktopicon

[Registry]
; 1. 마우스 우클릭 시 바로 뜨는 '도토리 이미지 뷰어로 보기' 메뉴
Root: HKCU; Subkey: "Software\Classes\SystemFileAssociations\image\shell\DotoriView"; ValueType: string; ValueData: "도토리 이미지 뷰어로 보기 (&D)"; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\SystemFileAssociations\image\shell\DotoriView"; ValueType: string; ValueName: "Icon"; ValueData: """{app}\DotoriImageViewer.exe"",0"; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\SystemFileAssociations\image\shell\DotoriView\command"; ValueType: string; ValueData: """{app}\DotoriImageViewer.exe"" ""%1"""; Flags: uninsdeletekey; Tasks: contextmenu

; 2. 연결 프로그램 (Open With) 등록
Root: HKCU; Subkey: "Software\Classes\Applications\DotoriImageViewer.exe"; ValueType: string; ValueName: "FriendlyAppName"; ValueData: "도토리 이미지 뷰어 (Dotori Image Viewer)"; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\Applications\DotoriImageViewer.exe\shell\open\command"; ValueType: string; ValueData: """{app}\DotoriImageViewer.exe"" ""%1"""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes"; ValueType: string; ValueName: ".jpg"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes"; ValueType: string; ValueName: ".jpeg"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes"; ValueType: string; ValueName: ".png"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes"; ValueType: string; ValueName: ".webp"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes"; ValueType: string; ValueName: ".gif"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes"; ValueType: string; ValueName: ".bmp"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes"; ValueType: string; ValueName: ".ico"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes"; ValueType: string; ValueName: ".svg"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes"; ValueType: string; ValueName: ".avif"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\Applications\DotoriImageViewer.exe\SupportedTypes"; ValueType: string; ValueName: ".heic"; ValueData: ""; Flags: uninsdeletekey; Tasks: contextmenu

; 3. ProgID 및 윈도우 탐색기 기본 사진 연결
Root: HKCU; Subkey: "Software\Classes\DotoriImageViewer.Image"; ValueType: string; ValueData: "도토리 이미지 파일"; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\DotoriImageViewer.Image\DefaultIcon"; ValueType: string; ValueData: """{app}\DotoriImageViewer.exe"",0"; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\DotoriImageViewer.Image\shell\open\command"; ValueType: string; ValueData: """{app}\DotoriImageViewer.exe"" ""%1"""; Flags: uninsdeletekey; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\.jpg\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\.jpeg\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\.png\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\.webp\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\.gif\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\.bmp\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\.ico\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\.svg\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\.avif\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu
Root: HKCU; Subkey: "Software\Classes\.heic\OpenWithProgids"; ValueType: string; ValueName: "DotoriImageViewer.Image"; ValueData: ""; Flags: uninsdeletevalue; Tasks: contextmenu

[Run]
Filename: "{app}\DotoriImageViewer.exe"; Description: "{cm:LaunchProgram,Dotori Image Viewer}"; Flags: nowait postinstall skipifsilent
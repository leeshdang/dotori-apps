; Inno Setup Script for Dotori Disk Check (DDC)
[Setup]
AppName=Dotori Disk Check
AppVersion=1.0.0
DefaultDirName={autopf}\DotoriDiskCheck
DefaultGroupName=Dotori Disk Check
OutputDir=dist\installer
OutputBaseFilename=Dotori-DiskCheck-win-x64
Compression=lzma2
SolidCompression=yes
ArchitecturesInstallIn64BitMode=x64
PrivilegesRequired=lowest
DisableProgramGroupPage=yes
ShowLanguageDialog=yes
UninstallDisplayIcon={app}\DDC.UI.exe

[Languages]
Name: "korean"; MessagesFile: "compiler:Languages\Korean.isl"
Name: "english"; MessagesFile: "compiler:Default.isl"
Name: "japanese"; MessagesFile: "compiler:Languages\Japanese.isl"
Name: "chinesesimplified"; MessagesFile: "D:\dotoritools\DIV\DIM\ChineseSimplified.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked

[Files]
Source: "dist\DDC.UI.exe"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\Dotori Disk Check"; Filename: "{app}\DDC.UI.exe"
Name: "{autodesktop}\Dotori Disk Check"; Filename: "{app}\DDC.UI.exe"; Tasks: desktopicon

[Run]
Filename: "{app}\DDC.UI.exe"; Description: "{cm:LaunchProgram,Dotori Disk Check}"; Flags: nowait postinstall skipifsilent

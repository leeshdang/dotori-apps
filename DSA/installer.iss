; Inno Setup Script for Dotori Search All (DSA)
[Setup]
AppName=Dotori Search All
AppVersion=1.0.0
DefaultDirName={autopf}\DotoriSearchAll
DefaultGroupName=Dotori Search All
OutputDir=dist\installer
OutputBaseFilename=Dotori-SearchAll-win-x64
Compression=lzma2
SolidCompression=yes
ArchitecturesInstallIn64BitMode=x64
PrivilegesRequired=lowest
DisableProgramGroupPage=yes
ShowLanguageDialog=yes
UninstallDisplayIcon={app}\DSA.UI.exe

[Languages]
Name: "korean"; MessagesFile: "compiler:Languages\Korean.isl"
Name: "english"; MessagesFile: "compiler:Default.isl"
Name: "japanese"; MessagesFile: "compiler:Languages\Japanese.isl"
Name: "chinesesimplified"; MessagesFile: "D:\dotoritools\DIV\DIM\ChineseSimplified.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked

[Files]
Source: "dist\DSA.UI.exe"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\Dotori Search All"; Filename: "{app}\DSA.UI.exe"
Name: "{autodesktop}\Dotori Search All"; Filename: "{app}\DSA.UI.exe"; Tasks: desktopicon

[Run]
Filename: "{app}\DSA.UI.exe"; Description: "{cm:LaunchProgram,Dotori Search All}"; Flags: nowait postinstall skipifsilent

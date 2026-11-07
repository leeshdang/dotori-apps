!macro customInstall
  ; [Dotori] Save the installer-selected language so the app loads it on first launch
  StrCpy $R8 "ko"
  StrCmp $LANGUAGE "1033" 0 +2
  StrCpy $R8 "en"
  StrCmp $LANGUAGE "1041" 0 +2
  StrCpy $R8 "ja"
  StrCmp $LANGUAGE "2052" 0 +2
  StrCpy $R8 "zh"
  FileOpen $R7 "$INSTDIR\resources\dotori-lang.txt" w
  FileWrite $R7 "$R8"
  FileClose $R7
  DetailPrint "Registering Dotori Zip Context Menu..."
  WriteRegStr HKCU "Software\Classes\*\shell\DotoriZip.Compress" "" "도토리집으로 압축하기(&A)..."
  WriteRegStr HKCU "Software\Classes\*\shell\DotoriZip.Compress" "Icon" "$INSTDIR\Dotori Zip.exe"
  WriteRegStr HKCU "Software\Classes\*\shell\DotoriZip.Compress\command" "" '"$INSTDIR\Dotori Zip.exe" --compress "%1"'

  WriteRegStr HKCU "Software\Classes\*\shell\DotoriZip.QuickZip" "" '도토리집으로 "%1.zip" 압축'
  WriteRegStr HKCU "Software\Classes\*\shell\DotoriZip.QuickZip" "Icon" "$INSTDIR\Dotori Zip.exe"
  WriteRegStr HKCU "Software\Classes\*\shell\DotoriZip.QuickZip\command" "" '"$INSTDIR\Dotori Zip.exe" --quick-zip "%1"'

  WriteRegStr HKCU "Software\Classes\Directory\shell\DotoriZip.Compress" "" "도토리집으로 압축하기(&A)..."
  WriteRegStr HKCU "Software\Classes\Directory\shell\DotoriZip.Compress" "Icon" "$INSTDIR\Dotori Zip.exe"
  WriteRegStr HKCU "Software\Classes\Directory\shell\DotoriZip.Compress\command" "" '"$INSTDIR\Dotori Zip.exe" --compress "%1"'

  WriteRegStr HKCU "Software\Classes\Directory\shell\DotoriZip.QuickZip" "" '도토리집으로 "%1.zip" 압축'
  WriteRegStr HKCU "Software\Classes\Directory\shell\DotoriZip.QuickZip" "Icon" "$INSTDIR\Dotori Zip.exe"
  WriteRegStr HKCU "Software\Classes\Directory\shell\DotoriZip.QuickZip\command" "" '"$INSTDIR\Dotori Zip.exe" --quick-zip "%1"'

  ; Archive associations
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.zip\shell\DotoriZip.Extract" "" "도토리집으로 압축풀기(&E)..."
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.zip\shell\DotoriZip.Extract" "Icon" "$INSTDIR\Dotori Zip.exe"
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.zip\shell\DotoriZip.Extract\command" "" '"$INSTDIR\Dotori Zip.exe" --extract "%1"'

  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.zip\shell\DotoriZip.ExtractHere" "" "여기에 압축풀기(&H)"
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.zip\shell\DotoriZip.ExtractHere" "Icon" "$INSTDIR\Dotori Zip.exe"
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.zip\shell\DotoriZip.ExtractHere\command" "" '"$INSTDIR\Dotori Zip.exe" --extract-here "%1"'

  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.zip\shell\DotoriZip.ExtractToFolder" "" "각각의 폴더에 압축풀기(&F)"
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.zip\shell\DotoriZip.ExtractToFolder" "Icon" "$INSTDIR\Dotori Zip.exe"
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.zip\shell\DotoriZip.ExtractToFolder\command" "" '"$INSTDIR\Dotori Zip.exe" --extract-to-folder "%1"'

  ; 7z
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.7z\shell\DotoriZip.Extract" "" "도토리집으로 압축풀기(&E)..."
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.7z\shell\DotoriZip.Extract" "Icon" "$INSTDIR\Dotori Zip.exe"
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.7z\shell\DotoriZip.Extract\command" "" '"$INSTDIR\Dotori Zip.exe" --extract "%1"'

  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.7z\shell\DotoriZip.ExtractHere" "" "여기에 압축풀기(&H)"
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.7z\shell\DotoriZip.ExtractHere" "Icon" "$INSTDIR\Dotori Zip.exe"
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.7z\shell\DotoriZip.ExtractHere\command" "" '"$INSTDIR\Dotori Zip.exe" --extract-here "%1"'

  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.7z\shell\DotoriZip.ExtractToFolder" "" "각각의 폴더에 압축풀기(&F)"
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.7z\shell\DotoriZip.ExtractToFolder" "Icon" "$INSTDIR\Dotori Zip.exe"
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.7z\shell\DotoriZip.ExtractToFolder\command" "" '"$INSTDIR\Dotori Zip.exe" --extract-to-folder "%1"'

  ; rar
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.rar\shell\DotoriZip.Extract" "" "도토리집으로 압축풀기(&E)..."
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.rar\shell\DotoriZip.Extract" "Icon" "$INSTDIR\Dotori Zip.exe"
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.rar\shell\DotoriZip.Extract\command" "" '"$INSTDIR\Dotori Zip.exe" --extract "%1"'

  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.rar\shell\DotoriZip.ExtractHere" "" "여기에 압축풀기(&H)"
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.rar\shell\DotoriZip.ExtractHere" "Icon" "$INSTDIR\Dotori Zip.exe"
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.rar\shell\DotoriZip.ExtractHere\command" "" '"$INSTDIR\Dotori Zip.exe" --extract-here "%1"'

  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.rar\shell\DotoriZip.ExtractToFolder" "" "각각의 폴더에 압축풀기(&F)"
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.rar\shell\DotoriZip.ExtractToFolder" "Icon" "$INSTDIR\Dotori Zip.exe"
  WriteRegStr HKCU "Software\Classes\SystemFileAssociations\.rar\shell\DotoriZip.ExtractToFolder\command" "" '"$INSTDIR\Dotori Zip.exe" --extract-to-folder "%1"'
!macroend

!macro customUnInstall
  DeleteRegKey HKCU "Software\Classes\*\shell\DotoriZip.Compress"
  DeleteRegKey HKCU "Software\Classes\*\shell\DotoriZip.QuickZip"
  DeleteRegKey HKCU "Software\Classes\Directory\shell\DotoriZip.Compress"
  DeleteRegKey HKCU "Software\Classes\Directory\shell\DotoriZip.QuickZip"
  DeleteRegKey HKCU "Software\Classes\SystemFileAssociations\.zip\shell\DotoriZip.Extract"
  DeleteRegKey HKCU "Software\Classes\SystemFileAssociations\.zip\shell\DotoriZip.ExtractHere"
  DeleteRegKey HKCU "Software\Classes\SystemFileAssociations\.zip\shell\DotoriZip.ExtractToFolder"
  DeleteRegKey HKCU "Software\Classes\SystemFileAssociations\.7z\shell\DotoriZip.Extract"
  DeleteRegKey HKCU "Software\Classes\SystemFileAssociations\.7z\shell\DotoriZip.ExtractHere"
  DeleteRegKey HKCU "Software\Classes\SystemFileAssociations\.7z\shell\DotoriZip.ExtractToFolder"
  DeleteRegKey HKCU "Software\Classes\SystemFileAssociations\.rar\shell\DotoriZip.Extract"
  DeleteRegKey HKCU "Software\Classes\SystemFileAssociations\.rar\shell\DotoriZip.ExtractHere"
  DeleteRegKey HKCU "Software\Classes\SystemFileAssociations\.rar\shell\DotoriZip.ExtractToFolder"
!macroend

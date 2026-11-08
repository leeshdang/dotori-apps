!macro customHeader
  !define MUI_LANGDLL_REGISTRY_ROOT "HKCU"
  !define MUI_LANGDLL_REGISTRY_KEY "Software\DotoriImageConverter"
  !define MUI_LANGDLL_REGISTRY_VALUENAME "InstallerLanguage"
!macroend

!macro preInit
  ; If running as an inner elevated child process, do not prompt for language again
  ${If} ${UAC_IsInnerInstance}
    ReadRegStr $0 HKCU "Software\DotoriImageConverter" "InstallerLanguage"
    ${If} $0 != ""
      StrCpy $LANGUAGE $0
    ${EndIf}
  ${EndIf}
!macroend

!macro customCheckAppRunning
  ; Forcefully kill any running instance of the app across all locations
  nsExec::Exec 'taskkill /F /T /IM "Dotori Image Converter.exe"'
  nsExec::Exec 'taskkill /F /T /IM "dotori-image-converter.exe"'
  Sleep 500
!macroend

!macro customUnInstallCheck
  ClearErrors
!macroend

!macro customRemoveFiles
  RMDir /r $INSTDIR
!macroend

!macro customInit
  ; Force terminate any running instances before reinstalling or upgrading
  nsExec::Exec 'taskkill /F /T /IM "${APP_EXECUTABLE_FILENAME}"'
  nsExec::Exec 'taskkill /F /T /IM "Dotori Image Converter.exe"'
  nsExec::Exec 'taskkill /F /T /IM "dotori-image-converter.exe"'
  Sleep 300

  ; Clean out old installation folders from previous per-user / per-machine installs
  RMDir /r "$LOCALAPPDATA\Programs\dotori-image-converter"
  RMDir /r "$LOCALAPPDATA\Programs\Dotori Image Converter"
  RMDir /r "$PROGRAMFILES64\Dotori Image Converter"
!macroend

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

  ; Clean up temporary registry key
  DeleteRegValue HKCU "Software\DotoriImageConverter" "InstallerLanguage"
!macroend

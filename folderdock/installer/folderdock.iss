; FolderDock Windows Installer Script (Inno Setup - Free & Open Source)
; Paths default relative to folderdock/installer/ and can be overridden via ISCC /D flags.

#ifndef AppVersion
  #define AppVersion "0.1.10"
#endif

#ifndef SourceExe
  #define SourceExe "..\target\release\folderdock.exe"
#endif

#ifndef ReadmeFile
  #define ReadmeFile "..\README.md"
#endif

#ifndef IconFile
  #define IconFile "..\assets\icon.ico"
#endif

#ifndef OutputDir
  #define OutputDir "..\dist"
#endif

#ifndef OutputBaseFilename
  #define OutputBaseFilename "FolderDock-v" + AppVersion + "-windows-x86_64-setup"
#endif

[Setup]
AppId={{8D6B2A1E-9C41-4F2A-A3B7-18F7E3D92A11}
AppName=FolderDock
AppVersion={#AppVersion}
AppVerName=FolderDock v{#AppVersion}
AppPublisher=FolderDock Contributors
DefaultDirName={localappdata}\Programs\FolderDock
DefaultGroupName=FolderDock
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
OutputDir={#OutputDir}
OutputBaseFilename={#OutputBaseFilename}
Compression=lzma2/ultra64
SolidCompression=yes
WizardStyle=modern
SetupIconFile={#IconFile}
UninstallDisplayIcon={app}\folderdock.exe
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
ChangesEnvironment=yes

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"
Name: "addtopath"; Description: "Add FolderDock folder to User PATH"; GroupDescription: "System Integration"

[Files]
Source: "{#SourceExe}"; DestDir: "{app}"; DestName: "folderdock.exe"; Flags: ignoreversion
Source: "{#ReadmeFile}"; DestDir: "{app}"; DestName: "README.md"; Flags: ignoreversion

[Icons]
Name: "{group}\FolderDock"; Filename: "{app}\folderdock.exe"
Name: "{group}\Uninstall FolderDock"; Filename: "{uninstallexe}"
Name: "{autodesktop}\FolderDock"; Filename: "{app}\folderdock.exe"; Tasks: desktopicon

[Registry]
Root: HKCU; Subkey: "Environment"; ValueType: expandsz; ValueName: "Path"; ValueData: "{olddata};{app}"; Tasks: addtopath; Check: NeedsAddPath(ExpandConstant('{app}'))

[Run]
Filename: "{app}\folderdock.exe"; Description: "{cm:LaunchProgram,FolderDock}"; Flags: nowait postinstall skipifsilent

[Code]
function NeedsAddPath(Param: string): boolean;
var
  OrigPath: string;
begin
  if not RegQueryStringValue(HKEY_CURRENT_USER, 'Environment', 'Path', OrigPath) then
  begin
    Result := True;
    exit;
  end;
  Result := Pos(';' + LowerCase(Param) + ';', ';' + LowerCase(OrigPath) + ';') = 0;
end;

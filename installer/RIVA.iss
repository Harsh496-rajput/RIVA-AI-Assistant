[Setup]
AppId=RIVA.Desktop
AppName=RIVA
AppVersion=0.7.1
AppVerName=RIVA 0.7.1
DefaultDirName={localappdata}\Programs\RIVA-Desktop
DefaultGroupName=RIVA
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64os
ArchitecturesInstallIn64BitMode=x64os
MinVersion=10.0
OutputDir=..\release
OutputBaseFilename=RIVA-Setup
Compression=lzma2/fast
SolidCompression=yes
WizardStyle=modern
UninstallDisplayIcon={app}\RIVA.exe
CloseApplications=yes
RestartApplications=no

[Files]
Source: "..\stage\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; GroupDescription: "Additional shortcuts"; Flags: unchecked

[Icons]
Name: "{group}\RIVA"; Filename: "{app}\RIVA.exe"; WorkingDir: "{app}"
Name: "{autodesktop}\RIVA"; Filename: "{app}\RIVA.exe"; Tasks: desktopicon; WorkingDir: "{app}"

[Run]
Filename: "{app}\RIVA.exe"; Description: "Launch RIVA"; WorkingDir: "{app}"; Flags: nowait postinstall skipifsilent

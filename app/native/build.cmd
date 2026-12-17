@echo off
cd /d "%~dp0"
set "REF=%ProgramFiles(x86)%\Reference Assemblies\Microsoft\Framework\.NETFramework\v4.8"
if not exist "%REF%\UIAutomationClient.dll" set "REF=%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\WPF"
"%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /codepage:65001 /optimize+ /platform:x64 /out:RivaBridge.exe /r:System.Web.Extensions.dll /r:System.Windows.Forms.dll /r:"%REF%\UIAutomationClient.dll" /r:"%REF%\UIAutomationTypes.dll" /r:"%REF%\WindowsBase.dll" Bridge.cs
exit /b %errorlevel%

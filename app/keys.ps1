$ErrorActionPreference='Stop'
[Console]::InputEncoding=[Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)
$r=[Console]::In.ReadToEnd() | ConvertFrom-Json
Add-Type -AssemblyName System.Windows.Forms,UIAutomationClient,UIAutomationTypes
Add-Type @'
using System;
using System.Runtime.InteropServices;
public class Target7 {
 [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr w,out int p);
}
'@
function Assert-Target {
 $id7=0
 $h=[Target7]::GetForegroundWindow()
 $null=[Target7]::GetWindowThreadProcessId($h,[ref]$id7)
 if($id7 -ne $r.pid -or $h.ToInt64() -ne $r.handle){throw "Focus changed"}
}
Assert-Target
$keys=@{'undo'='^z';'redo'='^y';'copy'='^c';'paste'='^v';'close'='^w';'next tab'='^{TAB}';'previous tab'='^+{TAB}';'new tab'='^t';'reload'='^r';'back'='%{LEFT}';'forward'='%{RIGHT}';'down'='{PGDN}';'up'='{PGUP}'}
if($r.mode -eq 'click'){
 $root=[System.Windows.Automation.AutomationElement]::FromHandle([IntPtr][long]$r.handle)
 $test=[System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::NameProperty,[string]$r.text,[System.Windows.Automation.PropertyConditionFlags]::IgnoreCase)
 $found=$root.FindAll([System.Windows.Automation.TreeScope]::Descendants,$test)
 if($found.Count -ne 1 -or !$found[0].Current.IsEnabled -or $found[0].Current.IsOffscreen){throw 'No single accessible match'}
 $act=$found[0].GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern)
 Assert-Target
 $rect=$found[0].Current.BoundingRectangle
 if($rect.IsEmpty){throw 'Control is not visible'}
 & (Join-Path $PSScriptRoot 'move.ps1') -X ([int]($rect.X+$rect.Width/2)) -Y ([int]($rect.Y+$rect.Height/2))
 Assert-Target
 if(!$found[0].Current.IsEnabled -or $found[0].Current.IsOffscreen -or $found[0].Current.Name -ne $r.text){throw 'Control moved'}
 $act.Invoke()
}elseif($r.mode -eq 'type'){
 if($r.text -match '[\r\n\x00-\x1f]'){throw 'Single line only'}
 $old=[Windows.Forms.Clipboard]::GetDataObject()
 try{
  [Windows.Forms.Clipboard]::SetText([string]$r.text)
  Assert-Target
  [Windows.Forms.SendKeys]::SendWait('^v')
  Start-Sleep -Milliseconds 450
 }finally{
  if([Windows.Forms.Clipboard]::GetText() -eq $r.text){
   if($null -ne $old){[Windows.Forms.Clipboard]::SetDataObject($old,$true)}else{[Windows.Forms.Clipboard]::Clear()}
  }
 }
}elseif($keys.ContainsKey($r.mode)){
 Assert-Target
 [Windows.Forms.SendKeys]::SendWait($keys[$r.mode])
}else{throw 'Invalid action'}
'OK'

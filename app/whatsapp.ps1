# Input is provided as data over stdin. No global keystrokes or clipboard.
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
$ae=[System.Windows.Automation.AutomationElement]
$tree=[System.Windows.Automation.TreeScope]::Descendants
$all=[System.Windows.Automation.Condition]::TrueCondition
function Get-RivaWindow {
 $windows=@(Get-Process -Name 'WhatsApp','WhatsApp.Root' -ErrorAction SilentlyContinue | Where-Object {$_.MainWindowHandle -ne 0})
 if($windows.Count -gt 1){throw 'Multiple WhatsApp windows. Keep one open and try again.'}
 if($windows.Count -eq 1){return $ae::FromHandle($windows[0].MainWindowHandle)}
}
function Get-RivaNodes {
 @($root.FindAll($tree,$all) | Where-Object { !$_.Current.IsOffscreen -and $_.Current.IsEnabled })
}
function Get-RivaValue($node){
 $v=$null
 if(!$node.TryGetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern,[ref]$v)){throw 'Text control unavailable. Use WhatsApp manually.'}
 return $v
}
function Assert-RivaChat {
 $nodes=Get-RivaNodes
 $rect=$root.Current.BoundingRectangle
 $headers=@($nodes | Where-Object { $_.Current.Name -eq $r.who -and $_.Current.BoundingRectangle.Left -gt ($rect.Left+$rect.Width*0.32) -and $_.Current.BoundingRectangle.Top -lt ($rect.Top+135) -and $_.Current.ControlType.ProgrammaticName -match 'Button|Text|Hyperlink' })
 if(!$headers.Count){throw 'Could not verify the chat header. Finish in WhatsApp manually.'}
 $edit=@($nodes | Where-Object { $_.Current.ControlType.ProgrammaticName -match 'Edit|Document' -and $_.Current.Name -match '^(Type a message|Message|Enter a message|Write a message|मैसेज लिखें|संदेश लिखें)' -and $_.Current.BoundingRectangle.Top -gt ($rect.Top+$rect.Height*0.55) })
 if($edit.Count -ne 1){throw 'Message box unavailable. Finish in WhatsApp manually.'}
 return Get-RivaValue $edit[0]
}
for($i=0;$i -lt 28;$i++){ $root=Get-RivaWindow; if($root){break};Start-Sleep -Milliseconds 350 }
if(!$root){throw 'WhatsApp window unavailable. Open and sign in to WhatsApp Desktop.'}
$handle=$root.Current.NativeWindowHandle
if($r.mode -eq 'prepare'){
 for($i=0;$i -lt 15;$i++){
  $search=@(Get-RivaNodes | Where-Object { $_.Current.ControlType.ProgrammaticName -match 'Edit|Document' -and $_.Current.Name -match 'Search|खोज' })
  if($search.Count -eq 1){break};Start-Sleep -Milliseconds 350
 }
 if($search.Count -ne 1){throw 'WhatsApp search unavailable. Sign in or finish manually.'}
 $v=Get-RivaValue $search[0]
 $v.SetValue($r.who)
 Start-Sleep -Milliseconds 1600
 $matchesFound=@(Get-RivaNodes | Where-Object {$_.Current.Name -eq $r.who -and $_.Current.ControlType.ProgrammaticName -match 'ListItem|Button|Text|DataItem' -and $_.Current.BoundingRectangle.Left -lt ($root.Current.BoundingRectangle.Left+$root.Current.BoundingRectangle.Width*0.35)})
 if($matchesFound.Count -ne 1){throw 'No unique exact chat. Select it manually. Nothing sent.'}
 $target=$matchesFound[0]
 $selected=$false
 for($i=0;$i -lt 5 -and $target;$i++){
  $pat=$null
  if($target.TryGetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern,[ref]$pat)){$pat.Select();$selected=$true;break}
  if($target.TryGetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern,[ref]$pat)){$pat.Invoke();$selected=$true;break}
  $target=[System.Windows.Automation.TreeWalker]::ControlViewWalker.GetParent($target)
 }
 if(!$selected){throw 'Could not select the chat. Nothing sent.'}
 Start-Sleep -Milliseconds 700
 $editor=Assert-RivaChat
 if($editor.Current.Value.Trim()){throw 'Existing draft left unchanged.'}
 @{handle=$handle;stage='review'} | ConvertTo-Json -Compress
 return
}
if($r.mode -ne 'send' -or $r.handle -ne $handle -or !$r.body){throw 'Approval no longer valid.'}
$editor=Assert-RivaChat
if($editor.Current.Value.Trim()){throw 'Existing draft left unchanged.'}
$editor.SetValue($r.body)
Start-Sleep -Milliseconds 400
$buttons=@(Get-RivaNodes | Where-Object { $_.Current.ControlType.ProgrammaticName -eq 'ControlType.Button' -and $_.Current.Name -match '^(Send|Send message|भेजें)$' -and $_.Current.BoundingRectangle.Top -gt ($root.Current.BoundingRectangle.Top+$root.Current.BoundingRectangle.Height*0.55) })
if($buttons.Count -ne 1){throw 'Check the draft in WhatsApp. Send button unavailable.'}
$editor=Assert-RivaChat
if($editor.Current.Value -cne $r.body){throw 'Draft changed. Check WhatsApp.'}
$buttons[0].GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke()
@{stage='clicked'} | ConvertTo-Json -Compress

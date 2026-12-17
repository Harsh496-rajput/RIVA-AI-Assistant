$ErrorActionPreference='Stop'
[Console]::InputEncoding=[Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)
$r=[Console]::In.ReadToEnd()|ConvertFrom-Json
Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes
function Find-All($root,$kind){
 $test=[Windows.Automation.PropertyCondition]::new([Windows.Automation.AutomationElement]::ControlTypeProperty,$kind)
 $root.FindAll([Windows.Automation.TreeScope]::Descendants,$test)
}
function Url-Of($item){
 try{return $item.GetCurrentPattern([Windows.Automation.ValuePattern]::Pattern).Current.Value}catch{return ''}
}
function Click-One($item){
 $rect=$item.Current.BoundingRectangle
 if(!$rect.IsEmpty -and !$item.Current.IsOffscreen){
  & (Join-Path $PSScriptRoot 'move.ps1') -X ([int]($rect.X+$rect.Width/2)) -Y ([int]($rect.Y+$rect.Height/2))
 }
 $item.GetCurrentPattern([Windows.Automation.InvokePattern]::Pattern).Invoke()
}
$window=[Windows.Automation.AutomationElement]::FromHandle([IntPtr][long]$r.handle)
if($window.Current.ProcessId -ne $r.pid){throw 'Window changed'}
$selected=$false
$playOnce=$false
for($attempt=0;$attempt -lt 20;$attempt++){
 Start-Sleep -Milliseconds 450
 $docs=Find-All $window ([Windows.Automation.ControlType]::Document)
 foreach($doc in $docs){
  $url=Url-Of $doc
  if($url -match '^https://www\.youtube\.com/results\?' -and $r.mode -eq 'search' -and !$selected){
   $term=[Uri]::UnescapeDataString(($url -split 'search_query=')[-1].Split('&')[0].Replace('+',' '))
   if($term -ne $r.query){continue}
   $links=Find-All $doc ([Windows.Automation.ControlType]::Hyperlink)
   foreach($link in $links){
    if((Url-Of $link) -match '^https://www\.youtube\.com/watch\?v=([a-zA-Z0-9_-]{11})'){
     $wanted=$Matches[1];Click-One $link;$selected=$true;break
    }
   }
  }elseif($url -match '^https://www\.youtube\.com/watch\?v=([a-zA-Z0-9_-]{11})'){
   if($r.mode -eq 'search' -and (!$selected -or $Matches[1] -ne $wanted)){continue}
   $buttons=Find-All $doc ([Windows.Automation.ControlType]::Button)
   $filters=@{pause='^Pause( \(k\))?$';play='^Play( \(k\))?$';next='^Next( |$)';previous='^Previous( |$)';toggle='^(Play|Pause)( \(k\))?$'}
   foreach($b in $buttons){
    if($b.Current.IsOffscreen){continue}
    $name=$b.Current.Name
    if($r.mode -eq 'search'){
     if($name -match $filters.pause){'playing';exit 0}
     if(!$playOnce -and $name -match $filters.play){Click-One $b;$playOnce=$true;break}
    }elseif($filters.ContainsKey($r.mode) -and $name -match $filters[$r.mode]){
     Click-One $b;'requested';exit 0
    }
   }
  }
 }
}
'unverified'

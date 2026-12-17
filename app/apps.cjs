const {execFile}=require('node:child_process')
const path=require('node:path')
const catalog={
 whatsapp:['WhatsApp','https://web.whatsapp.com/','WhatsApp Desktop'],
 github:['GitHub Desktop','https://github.com/','GitHub'],
 youtube:['YouTube','https://www.youtube.com/'],
 spotify:['Spotify','https://open.spotify.com/','Spotify Music'],
 telegram:['Telegram Desktop','https://web.telegram.org/','Telegram'],
 instagram:['Instagram','https://www.instagram.com/'],
 discord:['Discord','https://discord.com/app'],
 gmail:['Gmail','https://mail.google.com/'],
 netflix:['Netflix','https://www.netflix.com/'],
 facebook:['Facebook','https://www.facebook.com/'],
 teams:['Microsoft Teams','https://teams.microsoft.com/','Microsoft Teams (work or school)'],
 linkedin:['LinkedIn','https://www.linkedin.com/'],
 zoom:['Zoom Workplace','https://zoom.us/','Zoom'],
 outlook:['Outlook','https://outlook.live.com/','Outlook (new)','Outlook (classic)'],
 chatgpt:['ChatGPT','https://chatgpt.com/'],
 maps:['Google Maps','https://maps.google.com/'],
 drive:['Google Drive','https://drive.google.com/'],
 slack:['Slack','https://app.slack.com/']
}
function parseService(s){
 if(/^(?:don't|do not|never|मत |नहीं )/i.test(s))return ['unknown']
 const web=s.match(/^whats\s*app web\s+([^:]+):\s*(.+)$/i)
 if(web)return ['webDraft',web[1].trim(),web[2].trim()]
 const m=s.match(/^(?:send (?:a )?)?(?:msg|message|text|मैसेज|संदेश)(?: to)?\s+(.+?)\s+(?:on|via|using|पर|पे)\s+(?:whats\s*app|व्हाट्सएप|व्हाट्सऐप|वॉट्सऐप)(?:\s*[:,–-]\s*|\s+(?:(?:saying|that|कि)\s+)?)?(.*)$/i)
 if(m){
 const who=m[1].trim(),body=m[2].trim()
 return body&&!/^[.?!।]+$/.test(body)?['draft',who,body]:['recipient',who]
 }
 const h=s.match(/^(.+?)\s+(?:ko|को)\s+(?:whats\s*app|व्हाट्सएप|व्हाट्सऐप)\s+(?:par|pe|पर|पे)\s+(?:msg|message|मैसेज|संदेश)(?: karo| kro| bhejo| करो| भेजो)?(?:\s*[:,]?\s*)(.*)$/i)
 if(h)return h[2]?['draft',h[1].trim(),h[2].trim()]:['recipient',h[1].trim()]
 if(/^(?:open )?whats\s*app (?:web|in (?:google )?chrome)[.?!]*$/i.test(s))return ['site','whatsapp','chrome']
 const key=s.toLowerCase().replace(/[.!?।]+$/,'').replace(/^(?:please )?(?:open|launch|start|ओपन|खोलो) /,'').replace(/ (?:kholo|open karo|खोलो|खोल दो|ओपन करो)$/,'').replace(/ app$/,'').trim()
 const item=Object.keys(catalog).find(k=>[k,catalog[k][0].toLowerCase()].includes(key))
 if(item&&!['whatsapp','github','youtube'].includes(item))return ['service',item]
 return null
}
function powershell(script,input,signal){
 return new Promise((resolve,reject)=>{
 const p=execFile('powershell.exe',['-NoLogo','-NoProfile','-NonInteractive','-Command',script],{windowsHide:true,timeout:30000,signal},(err,out,stderr)=>{
 if(err)return reject(Error(stderr.trim().split('\n')[0].slice(0,180)||'Windows app access failed. No automatic retry.'))
 resolve(out.trim())
 })
 p.stdin.on('error',()=>{})
 p.stdin.end(Buffer.from(JSON.stringify(input),'utf8').toString('base64'))
 })
}
const preamble=`$ErrorActionPreference='Stop'
[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)
$r=ConvertFrom-Json -InputObject ([Text.Encoding]::UTF8.GetString([Convert]::FromBase64String([Console]::In.ReadToEnd())))
`
async function launch(key,signal,custom){
 const entry=key==='installed'&&custom&&/^[\p{L}\p{N} .+()&_-]{2,64}$/u.test(custom)?[custom]:Object.hasOwn(catalog,key)?catalog[key]:null
 if(!entry)throw Error('Unsupported app')
 const result=await powershell(preamble+`
 $all=@(Get-StartApps)
 foreach($name in $r.names) {
  $found=@($all | Where-Object { $_.Name -eq $name })
  if($found.Count -gt 1){throw 'Multiple installed apps match. Choose one manually.'}
  if($found.Count -eq 1){
   $id=$found[0].AppID
   if(!$id -or $id -match '["\\r\\n]'){throw 'Invalid app entry'}
   Start-Process -FilePath explorer.exe -ArgumentList ('"shell:AppsFolder\\'+$id+'"')
   'opened'
   return
  }
 }
 if($r.key -eq 'youtube'){
  $folders=@([Environment]::GetFolderPath('Programs'),[Environment]::GetFolderPath('CommonPrograms'))
  $shortcuts=@(foreach($dir in $folders){
   if($dir -and (Test-Path -LiteralPath $dir)){
    Get-ChildItem -LiteralPath $dir -Filter 'YouTube.lnk' -File -Recurse -ErrorAction SilentlyContinue
   }
  })
  $valid=@()
  if($shortcuts.Count){
   $ws=New-Object -ComObject WScript.Shell
   foreach($link in $shortcuts){
    $info=$ws.CreateShortcut($link.FullName)
    $exe=[IO.Path]::GetFileName($info.TargetPath)
    if($exe -match '^(chrome|msedge|brave)(_proxy)?\\.exe$' -and $info.Arguments -match '(?:^| )--app-id=[a-p]{32}(?: |$)'){$valid+=$link}
   }
  }
  if($valid.Count -gt 1){throw 'Multiple YouTube app shortcuts. Choose one from Start.'}
  if($valid.Count -eq 1){Start-Process -FilePath $valid[0].FullName;'opened';return}
 }
 if($r.key -eq 'whatsapp'){
  $wa=Get-AppxPackage -Name '*WhatsAppDesktop' | Select-Object -First 1
  if($wa -or (Test-Path 'Registry::HKEY_CLASSES_ROOT\\whatsapp')){Start-Process 'whatsapp://';'opened';return}
 }
 'missing'`,{key,names:[entry[0],...entry.slice(2)]},signal)
 if(!['opened','missing'].includes(result))throw Error('Could not determine app availability.')
 return result==='opened'
}
async function selectRoute(key,override,open=launch,signal){
 const [name,url]=catalog[key]
 if(!override&&await open(key,signal))return {native:true,name}
 return {native:false,name,url,channel:override||'chrome'}
}
async function whatsapp(mode,who,body,signal,handle){
 const script=require('node:fs').readFileSync(path.join(__dirname,'whatsapp.ps1'),'utf8')
 const result=await powershell(preamble+script,{mode,who,body,handle},signal)
 return JSON.parse(result)
}
module.exports={parseService,selectRoute,whatsapp,catalog,launch,probe}
async function probe(signal){
 const s=await powershell(preamble+`$names=@(Get-StartApps | Where-Object { $_.Name -in @('YouTube','WhatsApp','WhatsApp Desktop','Google Chrome','Visual Studio Code') } | ForEach-Object { $_.Name })
 $names -join '|'`,{},signal)
 return s?s.split('|'):[]
}

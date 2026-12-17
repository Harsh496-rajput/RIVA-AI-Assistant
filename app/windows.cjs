const {execFile}=require('node:child_process')
const path=require('node:path')
const {labels}=require('./commands.cjs')
const {catalog}=require('./apps.cjs')

function call(input,signal){
 return new Promise((resolve,reject)=>{
  const child=execFile(path.join(__dirname,'native','RivaBridge.exe'),[],{
   timeout:input.action==='player'?17500:6500,windowsHide:true,signal,encoding:'utf8'
  },(err,stdout)=>{
   let result
   try{result=JSON.parse(stdout.trim().replace(/^\uFEFF/,''))}
   catch{
    return reject(Error(err?.killed?'Windows control timed out. Check the target window.':'Windows controls unavailable. Check the installation and .NET Framework 4.8.'))
   }
   if(err||result?.error)return reject(Error(result?.error||'Windows did not complete the request.'))
   resolve(result)
  })
  child.stdin.on('error',()=>{})
  child.stdin.end(JSON.stringify(input))
 })
}
const procs={
 files:['explorer'],notepad:['notepad'],code:['code','code - insiders'],paint:['mspaint','paint'],
 calc:['calculator','calculatorapp','win32calc'],settings:['systemsettings'],word:['winword'],excel:['excel'],
 powerpoint:['powerpnt'],whatsapp:['whatsapp','whatsapp.root'],github:['githubdesktop','github desktop'],
 spotify:['spotify'],telegram:['telegram'],discord:['discord'],teams:['ms-teams','teams'],zoom:['zoom'],
 slack:['slack'],chatgpt:['chatgpt'],outlook:['outlook','olk'],youtube:['youtube'],netflix:['netflix'],
 instagram:['instagram'],facebook:['facebook'],linkedin:['linkedin'],drive:['googledrivefs']
}
const browserTitle=/\s[-–—]\s(?:Google Chrome|Microsoft\u200b? Edge|Brave)(?:\s.*)?$/i
function matches(w,key){
 if(!w?.title||!w.pid||!w.handle)return false
 if(key==='chrome'||key==='msedge')return w.process===key&&browserTitle.test(w.title)
 if(procs[key]?.includes(w.process))return true
 if(!Object.hasOwn(labels,key))return false
 const title=w.title.toLowerCase().replace(/\s+/g,' ').trim()
 if(w.process==='applicationframehost'&&!catalog[key])return title===labels[key].toLowerCase()
 if(!catalog[key]||!['chrome','msedge','brave','applicationframehost'].includes(w.process)||browserTitle.test(w.title))return false
 return [labels[key],key,...catalog[key].slice(2)].some(s=>{
  const name=s.toLowerCase()
  return title===name||title.endsWith(' - '+name)||title.startsWith(name+' - ')||title.startsWith(name+' • ')
 })
}
function address(w){return {handle:w.handle,pid:w.pid}}
const delay=ms=>new Promise(r=>setTimeout(r,ms))
async function find(key,signal,retries=0){
 for(let i=0;i<=retries;i++){
  if(signal?.aborted)throw Error('Stopped')
  const candidates=(await call({action:'windows'},signal)).filter(w=>matches(w,key))
  if(candidates.length||i===retries)return candidates
  await delay(350)
 }
}
async function choose(key,items,dialog,win,mode){
 if(items.length===0)throw Error('No visible '+labels[key]+' window found.')
 if(items.length===1&&!(mode==='close'&&['chrome','msedge','word','excel','powerpoint','code'].includes(key)))return items[0]
 if(items.length>6)throw Error('More than six matching windows. Choose the right one in Windows.')
 const detail=items.map((w,i)=>(i+1)+'. '+w.title.slice(0,95)).join('\n')
 const answer=await dialog.showMessageBox(win,{type:'question',buttons:['Cancel',...items.map((w,i)=>mode.charAt(0).toUpperCase()+mode.slice(1)+' '+(i+1))],defaultId:0,cancelId:0,
  message:'Which '+labels[key]+' window should I '+mode+'?',detail:(mode==='close'?'Save your work first.\n':'')+detail})
 return items[answer.response-1]
}
async function control(key,mode,win,dialog,signal,check){
 const target=await choose(key,await find(key,signal,2),dialog,win,mode)
 check()
 if(!target)return 'Cancelled.'
 const current=(await find(key,signal)).find(w=>w.handle===target.handle&&w.pid===target.pid)
 if(!current||current.title!==target.title)throw Error('Window changed. Check the target and retry.')
 check()
 const answer=await call({action:'window',mode,...address(target)},signal)
 check()
 if(mode==='close')return answer.closed?labels[key]+' window closed.':'Close requested. Check '+labels[key]+' for a save prompt.'
 return labels[key]+' • '+mode+' requested.'
}
const settings={bluetooth:'bluetooth',wifi:'network-wifi',sound:'sound',display:'display',battery:'batterysaver',
 network:'network-status',microphone:'privacy-microphone',camera:'privacy-webcam','volume mixer':'apps-volume',
 'windows update':'windowsupdate',personalization:'personalization'}
module.exports={call,find,choose,control,matches,address,settings}

const {desktopCapturer,dialog,app}=require('electron')
const fs=require('node:fs'),path=require('node:path'),{execFile}=require('node:child_process')
let current,clock,frame,serial=0
function end(say){
 serial++;clearInterval(clock);current=null;frame=null
 say('Sharing off.',{sharing:false})
}
async function sources(types,width){
 return desktopCapturer.getSources({types,thumbnailSize:{width,height:Math.round(width*.63)},fetchWindowIcons:false})
}
async function pick(win,check){
 const mode=await dialog.showMessageBox(win,{message:'What may RIVA see?',detail:'Local live preview. Hide private information. Stop with Ctrl + Shift + X.',buttons:['Cancel','One window','A display'],cancelId:0,defaultId:0})
 check();if(!mode.response)return
 const type=mode.response===1?'window':'screen'
 const all=(await sources([type],0)).filter(x=>x.name!=='RIVA')
 if(!all.length)throw Error('No windows available.')
 let i=0
 while(i<all.length){
  const batch=all.slice(i,i+5)
  const more=i+5<all.length
  const choice=await dialog.showMessageBox(win,{message:'Choose a source',detail:batch.map((v,n)=>(n+1)+'  '+v.name.slice(0,110)).join('\n'),buttons:['Cancel',...batch.map((_,n)=>String(n+1)),...(more?['More']:[])],cancelId:0,defaultId:0})
  check();if(!choice.response)return
  if(choice.response<=batch.length)return {type,id:batch[choice.response-1].id,name:batch[choice.response-1].name}
  i+=5
 }
}
async function capture(target){
 const src=(await sources([target.type],2200)).find(s=>s.id===target.id)
 if(!src||src.thumbnail.isEmpty())throw Error('Source unavailable. Restore it and share again.')
 return src.thumbnail
}
async function start(win,say,check){
 end(say)
 const target=await pick(win,check)
 check();if(!target)return say('Cancelled.')
 const epoch=serial
 let running=false
 current=target
 async function tick(){
  if(running||serial!==epoch)return
  running=true
  try{
   const img=await capture(target)
   if(epoch!==serial)return
   frame=img
   say('',{preview:img.resize({width:320}).toDataURL()})
  }catch{if(epoch===serial)end(say)}finally{running=false}
 }
 say('Sharing locally • '+target.name+'\nSay “Debug my code” or “Stop sharing”.',{sharing:true,review:true})
 await tick()
 if(epoch===serial)clock=setInterval(tick,1700)
}
async function shot(win,say,check){
 const target=current||await pick(win,check)
 if(!target)return say('Cancelled.')
 const img=await capture(target);check()
 const file=path.join(app.getPath('pictures'),'RIVA-'+Date.now()+'.png')
 fs.writeFileSync(file,img.toPNG(),{flag:'wx'});say('Saved '+file,{review:true})
}
async function read(check){
 if(!current||!frame)throw Error('Choose Share screen first, then ask about the visible error.')
 const epoch=serial
 const img=await capture(current);check()
 if(epoch!==serial)throw Error('Sharing stopped.')
 const text=await new Promise((res,rej)=>{
  const p=execFile('powershell.exe',['-NoProfile','-NonInteractive','-File',path.join(__dirname,'read.ps1')],{windowsHide:true,timeout:23000},(err,v)=>err?rej(Error('OCR unavailable. Check Windows language support.')):res(v.trim().slice(0,9000)))
  p.stdin.on('error',()=>{});p.stdin.end(img.toPNG().toString('base64'))
 })
 check();if(epoch!==serial)throw Error('Sharing stopped.')
 if(!text)throw Error('No readable text. Enlarge the error and try again.')
 return text
}
module.exports={start,end,shot,read,active:()=>!!current}

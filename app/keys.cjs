const {execFile}=require('node:child_process'),path=require('node:path')
module.exports=async function keys(mode,text,{desktop,signal,win,dialog,check}){
 const browser=['new tab','next tab','previous tab','close','reload','forward','back'].includes(mode)
 const windows=await desktop.call({action:'windows'},signal)
 let target=windows[0]
 if(browser){
  const list=windows.filter(w=>['chrome','msedge'].includes(w.process)&&/Google Chrome|Microsoft Edge/i.test(w.title))
  if(!list.length&&mode==='new tab')return require('./personal.cjs').launch('https://www.google.com/').then(()=>'Chrome requested.')
  target=list.find(w=>w.process==='chrome')||list[0]
 }
 if(!target)throw Error('Bring the target window to the front first.')
 check()
 if(!['next tab','previous tab','new tab','down','up','copy'].includes(mode)){
  const choice=await dialog.showMessageBox(win,{message:mode+' • '+target.title,detail:(text||'Check the target and save any unsaved work.')+(mode==='type'?' This briefly uses the Windows clipboard.':''),buttons:['Cancel','Continue'],defaultId:0,cancelId:0})
  check();if(choice.response!==1)return 'Cancelled.'
 }
 const fresh=await desktop.call({action:'windows'},signal)
 if(!fresh.some(w=>w.pid===target.pid&&w.handle===target.handle&&w.title===target.title))throw Error('Target changed. Cancelled.')
 const addr=desktop.address(target)
 check()
 if(mode==='close app'){
  const r=await desktop.call({action:'window',mode:'close',...addr},signal)
  return r.closed?'Window closed.':'Check for a save prompt.'
 }
 await desktop.call({action:'window',mode:'focus',...addr},signal)
 check()
 return new Promise((resolve,reject)=>{
  const child=execFile('powershell.exe',['-NoProfile','-NonInteractive','-STA','-File',path.join(__dirname,'keys.ps1')],{signal,windowsHide:true,timeout:12500},(e,out)=>e||out.trim()!=='OK'?reject(Error('Check window focus, button name and PowerShell permissions.')):resolve(mode+' requested in '+target.process+'.'))
  child.stdin.on('error',()=>{});child.stdin.end(JSON.stringify({...addr,mode,text}))
 })
}

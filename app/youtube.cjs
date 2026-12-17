const {execFile}=require('node:child_process'),path=require('node:path')
async function chromePlayer(mode,query,desktop,signal,check){
 if(mode==='search')await require('./personal.cjs').launch('https://www.youtube.com/results?search_query='+encodeURIComponent(query))
 let matches=[]
 for(let i=0;i<14;i++){
  check()
  matches=(await desktop.find('chrome',signal)).filter(w=>/youtube/i.test(w.title))
  if(matches.length)break
  await new Promise(resolve=>setTimeout(resolve,350))
 }
 check()
 if(matches.length!==1)throw Error('Keep one Chrome window showing YouTube, then try again.')
 const data={mode,query,...desktop.address(matches[0])}
 return new Promise((resolve,reject)=>{
  const p=execFile('powershell.exe',['-NoProfile','-NonInteractive','-File',path.join(__dirname,'youtube.ps1')],{signal,timeout:22000,windowsHide:true},(err,out)=>resolve(err?'unverified':out.trim()))
  p.stdin.on('error',()=>{});p.stdin.end(JSON.stringify(data))
 })
}
module.exports=chromePlayer

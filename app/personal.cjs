const fs=require('node:fs'),path=require('node:path')
const {spawn}=require('node:child_process')
function launch(url,env=process.env){
 const exe=[env.ProgramFiles,env['ProgramFiles(x86)'],env.LOCALAPPDATA].filter(Boolean).map(d=>path.join(d,'Google','Chrome','Application','chrome.exe')).find(f=>fs.existsSync(f))
 if(!exe)throw Error('Google Chrome not found.')
 const args=[]
 let profile=env.RIVA_CHROME_PROFILE
 if(!profile)try{profile=JSON.parse(fs.readFileSync(path.join(env.LOCALAPPDATA,'Google','Chrome','User Data','Local State'),'utf8')).profile.last_used}catch{}
 if(profile&&/^(Default|Profile [0-9]+)$/.test(profile)&&fs.existsSync(path.join(env.LOCALAPPDATA,'Google','Chrome','User Data',profile)))args.push('--profile-directory='+profile)
 if(url){if(!/^https:\/\//.test(url))throw Error('Unsupported address');args.push(url)}
 return new Promise((resolve,reject)=>{
  const child=spawn(exe,args,{shell:false,detached:true,stdio:'ignore'})
  child.once('error',reject)
  child.once('spawn',()=>{child.unref();resolve()})
 })
}
function song(q){
 if(!q||/^(?:(?:any|a|some|good|nice|random|koi|bhi|accha|acha|sa|ek|कोई|भी|अच्छा|सा|एक|गाना|song|gaana|gana|music|म्यूजिक|सॉन्ग)\s*)+$/iu.test(q)){
  const choices=['Ilahi Arijit Singh official song','Kho Gaye Hum Kahan official song','Safarnama Lucky Ali official song','Love You Zindagi official song']
  return choices[Math.floor(Math.random()*choices.length)]
 }
 return q
}
function memory(dir){
 const file=path.join(dir,'preferences-v7.json')
 function read(){try{return JSON.parse(fs.readFileSync(file,'utf8'))||{}}catch{return {}}}
 function routine(name,steps){
  const pref=read()
  if(steps){pref.routines={...pref.routines,[name]:steps};fs.writeFileSync(file,JSON.stringify(pref),{mode:0o600})}
  return pref.routines?.[name]
 }
 return {read,routine,clear(){fs.rmSync(file,{force:true})},save(key,value){
  if(!['name','education','music'].includes(key)||!value.trim()||value.length>100||/[<>\r\n]/.test(value))throw Error('Use a short plain text value.')
  fs.writeFileSync(file,JSON.stringify({...read(),[key]:value.trim()}),{mode:0o600})
 }}
}
module.exports={launch,song,memory}

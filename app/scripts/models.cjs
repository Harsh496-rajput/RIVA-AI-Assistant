const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {pipeline}=require('node:stream/promises')
const rel='onnx-community/whisper-small'
const root=path.resolve(__dirname,'..','models',rel)
const installed=path.join(process.env.LOCALAPPDATA||'','Programs','RIVA-Desktop','resources','app','models',rel)
async function valid(file,hash){
 if(!fs.existsSync(file))return false
 const h=crypto.createHash('sha256')
 for await(const chunk of fs.createReadStream(file))h.update(chunk)
 return h.digest('hex')===hash
}
async function prepare(){
 for(const [file,hash] of Object.entries(require('./checksums.json'))){
  const target=path.join(root,file),source=path.join(installed,file),tmp=target+'.partial'
  if(await valid(target,hash))continue
  fs.mkdirSync(path.dirname(target),{recursive:true})
  try{
   if(await valid(source,hash)){
    console.log('Copy from installed RIVA:',file);fs.copyFileSync(source,tmp)
   }else{
    console.log('Download from Hugging Face:',file)
    const res=await fetch('https://huggingface.co/'+rel+'/resolve/main/'+file,{signal:AbortSignal.timeout(600000)})
    if(!res.ok)throw Error('HTTP '+res.status+' for '+file)
    await pipeline(res.body,fs.createWriteStream(tmp))
   }
   if(!await valid(tmp,hash))throw Error('Model checksum mismatch for '+file+'. Use the matching RIVA 0.6 installation.')
   fs.renameSync(tmp,target)
  }finally{fs.rmSync(tmp,{force:true})}
 }
 console.log('Local Whisper Small files verified.')
}
prepare().catch(e=>{console.error(e.message);process.exitCode=1})

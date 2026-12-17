const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {execFile,spawn}=require('node:child_process'),execute=require('node:util').promisify(execFile)
const {pipeline}=require('node:stream/promises')
const model='qwen2.5:3b',base='http://127.0.0.1:11434/api/'
async function install(signal,say,request){
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'riva-ollama-'))
 const exe=path.join(folder,'OllamaSetup.exe')
 try{
  say('Downloading the Ollama Windows installer…')
  let url='https://ollama.com/download/OllamaSetup.exe',r
  for(let i=0;i<8;i++){
   r=await request(url,{signal,redirect:'manual'})
   if(r.ok)break
   if(![301,302,303,307,308].includes(r.status))throw Error('Installer download failed.')
   const next=new URL(r.headers.get('location'),url)
   if(next.protocol!=='https:'||!/(^|\.)(ollama\.com|github\.com|githubusercontent\.com)$/.test(next.hostname))throw Error('Unexpected download host. Setup stopped.')
   url=next.href
  }
  if(!r.ok)throw Error('Installer download failed.')
  let bytes=0,last=0
  await pipeline(r.body,async function*(src){for await(const chunk of src){
   bytes+=chunk.length
   if(bytes>4000000000)throw Error('Unexpected installer size.')
   if(bytes-last>16000000){say('Ollama installer • '+Math.round(bytes/1e6)+' MB');last=bytes}
   yield chunk
  }},fs.createWriteStream(exe,{flags:'wx'}),{signal})
  signal.throwIfAborted()
  say('Checking Windows signature and publisher…')
  const script="$s=Get-AuthenticodeSignature -LiteralPath $env:RIVA_SETUP_FILE; if($s.Status -ne 'Valid' -or $s.SignerCertificate.Subject -notmatch '(^|, )O=Ollama Inc\\.(,|$)'){exit 1}; Write-Output 'OK'"
  const ps=path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe')
  const valid=await execute(ps,['-NoProfile','-NonInteractive','-Command',script],{env:{...process.env,RIVA_SETUP_FILE:exe},signal,windowsHide:true,timeout:90000}).catch(()=>null)
  signal.throwIfAborted()
  if(valid?.stdout.trim()!=='OK')throw Error('Could not verify Ollama Inc. signature. Installer was not run.')
  say('Installing Ollama… Windows may ask for confirmation.')
  await execute(exe,['/SILENT','/NORESTART'],{cwd:folder}).catch(()=>{throw Error('Ollama installation cancelled or failed.')})
 }finally{fs.rmSync(folder,{force:true,recursive:true,maxRetries:2})}
}
async function setup({ask,signal,say,request=fetch,installer=install,find=()=>[process.env.LOCALAPPDATA&&path.join(process.env.LOCALAPPDATA,'Programs'),process.env.ProgramFiles].filter(Boolean).map(p=>path.join(p,'Ollama','ollama.exe')).find(p=>fs.existsSync(p))}){
 const approval=await ask({message:'Allow Ollama setup and model download?',detail:'If needed, download and install the signed Ollama Windows app, start its local service and download Qwen 2.5 3B. Allow several GB of internet and disk usage. Existing local text models are reused. Windows may ask for approval. No files or prompts are uploaded to a cloud AI.',buttons:['Cancel','Allow download and setup'],cancelId:0,defaultId:0,noLink:true})
 if(approval?.response!==1)return false
 signal.throwIfAborted()
 const list=async()=>{
  try{
   const r=await request(base+'tags',{redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(2500)])})
   if(!r.ok)throw Error()
   const {models}=await r.json()
   return Array.isArray(models)?models:null
  }catch{signal.throwIfAborted();return null}
 }
 say('Looking for Ollama and local models…')
 let models=await list()
 if(!models){
  if(!find())await installer(signal,say,request)
  signal.throwIfAborted()
  models=await list()
  if(!models&&find()){
   const child=spawn(find(),['serve'],{windowsHide:true,detached:true,stdio:'ignore',env:{...process.env,OLLAMA_HOST:'127.0.0.1:11434'}})
   child.on('error',()=>{});child.unref()
  }
  for(let i=0;!models&&i<40;i++){await new Promise(r=>setTimeout(r,750));signal.throwIfAborted();models=await list()}
  if(!models)throw Error('Start Ollama, then retry setup.')
 }
 const choose=arr=>arr?.find(m=>m.name&&!/:cloud|[-]cloud|embed/i.test(m.name)&&!m.remote_model&&!m.remote_host)
 if(!choose(models)){
  say('Downloading Qwen 2.5 3B…')
  const r=await request(base+'pull',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,stream:true}),signal,redirect:'error'})
  if(!r.ok)throw Error('Model download failed. Check internet and storage.')
  let pending='',last=-1
  const decoder=new TextDecoder()
  for await(const bytes of r.body){
   signal.throwIfAborted()
   const rows=(pending+decoder.decode(bytes,{stream:true})).split('\n');pending=rows.pop()
   for(const row of rows.filter(Boolean)){
    const status=JSON.parse(row)
    if(status.error)throw Error('Ollama could not download this model.')
    const pct=Math.floor(100*status.completed/status.total)
    if(Number.isFinite(pct)&&pct!==last){last=pct;say('Qwen model layer • '+pct+'%')}
   }
  }
  models=await list()
 }
 signal.throwIfAborted()
 if(!choose(models))throw Error('Model not found after setup. Check Ollama and retry.')
 say('Local model detected • '+choose(models).name)
 return true
}
module.exports={setup}

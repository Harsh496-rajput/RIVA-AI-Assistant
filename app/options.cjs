const fs=require('node:fs'),path=require('node:path')
let provider=null,local=false
function init(dir){
 try{local=fs.readFileSync(path.join(dir,'setup-v7.txt'),'utf8')==='ollama';return true}catch{return false}
}
function settings(value){
 const {kind,model,key,url}=value
 if(typeof key!=='string'||!/^[!-~]{8,512}$/.test(key))throw Error('Enter your API key.')
 if(kind==='router'){
  if(!/^sk-or-[a-zA-Z0-9_-]{15,220}$/.test(key))throw Error('Check the OpenRouter key.')
  return {name:'OpenRouter',model:'openrouter/free',key,url:'https://openrouter.ai/api/v1/chat/completions'}
 }
 if(typeof model!=='string'||!/^[a-zA-Z0-9._:/-]{1,140}$/.test(model))throw Error('Enter a valid model ID from your provider.')
 if(kind==='gemini')return {name:'Gemini',model,key,url:'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions'}
 if(kind!=='custom'||typeof url!=='string')throw Error('Select an API provider.')
 let target
 try{target=new URL(url)}catch{throw Error('Enter the full HTTPS chat completions URL.')}
 if(target.protocol!=='https:'||target.username||target.password||target.search||target.hash||!target.pathname.endsWith('/chat/completions'))throw Error('Use an HTTPS URL ending in /chat/completions, without credentials or query parameters.')
 return {name:target.host,model,key,url:target.href}
}
function set(value,dir){
 const selected=value===''||value==='ollama'?null:settings(typeof value==='string'?{kind:'router',key:value}:value)
 const mode=value==='ollama'?'ollama':'commands'
 if(dir)fs.writeFileSync(path.join(dir,'setup-v7.txt'),mode)
 local=mode==='ollama';provider=selected
}
module.exports={set,active:()=>!!provider,config:()=>provider,init,local:()=>local,settings}

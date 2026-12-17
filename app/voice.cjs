const decode=require('./decode.cjs')
let model
process.parentPort.on('message',async({data})=>{
 const {token,audio}=data
 try{
 const {pipeline,env}=await import('@huggingface/transformers')
 env.allowRemoteModels=false
 env.localModelPath=require('node:path').join(__dirname,'models')+require('node:path').sep
 model ||= await pipeline('automatic-speech-recognition','onnx-community/whisper-small',{dtype:'q8',session_options:{intraOpNumThreads:Math.min(2,Math.max(1,require('node:os').availableParallelism()-1)),interOpNumThreads:1}})
 const result=await decode(model,new Float32Array(audio))
 process.parentPort.postMessage({...result,text:data.dictation?result.text:require('./normalize.cjs')(result.text),token})
 }catch(e){process.parentPort.postMessage({error:e.message,token})}
})

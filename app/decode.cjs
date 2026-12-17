// Whisper multilingual: choose language on the first token, then force transcription.
module.exports=async function decode(pipe,audio){
 const {input_features}=await pipe.processor(audio)
 const cfg=pipe.model.generation_config
 const en=cfg.lang_to_id['<|en|>'],hi=cfg.lang_to_id['<|hi|>']
 const prefix=(ids,logits)=>{
  const n=ids[0].length
  if(n<=3){
   const a=logits.data
   const token=n===1?(a[hi]>a[en]?hi:en):n===2?cfg.task_to_id.transcribe:cfg.no_timestamps_token_id
   a.fill(-Infinity);a[token]=0
  }
  return logits
 }
 const ids=await pipe.model.generate({inputs:input_features,decoder_input_ids:[cfg.decoder_start_token_id],logits_processor:[prefix],max_new_tokens:208})
 const text=pipe.tokenizer.batch_decode(ids,{skip_special_tokens:true})[0].trim()
 return {text,lang:Number(ids.data[1])===hi?'hi':'en'}
}

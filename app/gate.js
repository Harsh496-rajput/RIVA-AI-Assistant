// 16 kHz mono PCM. Keep a lead-in so soft initial consonants survive.
class VoiceGate {
 constructor(emit){this.emit=emit;this.floor=.002;this.reset()}
 reset(){this.live=false;this.frames=[];this.count=this.talk=this.quiet=0}
 push(block){
  let sum=0
  for(const v of block)sum+=v*v
  const level=Math.sqrt(sum/block.length)
  const loud=level>Math.max(.009,Math.min(.065,this.floor*3))
  if(!this.live&&!loud)this.floor=.96*this.floor+.04*level
  this.frames.push(block.slice());this.count+=block.length
  if(!this.live){
   while(this.count>4800&&this.frames.length>1)this.count-=this.frames.shift().length
   if(!loud)return
   this.live=true
  }
  if(loud){this.talk+=block.length;this.quiet=0}else this.quiet+=block.length
  if(this.quiet>=13600||this.count>=448000){
   if(this.talk>=2400){
    const audio=new Float32Array(this.count)
    let offset=0
    for(const f of this.frames){audio.set(f,offset);offset+=f.length}
    this.emit(audio)
   }
   this.reset()
  }
 }
}
if(typeof module!=='undefined')module.exports=VoiceGate

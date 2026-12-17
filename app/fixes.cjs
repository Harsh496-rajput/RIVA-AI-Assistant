// Exact, opt-in recognition corrections. Only ordinary local controls are eligible.
const path=require('node:path'),fs=require('node:fs')
const parse=require('./parse.cjs')
const key=s=>s.normalize('NFKC').trim().toLowerCase().replace(/[.?,!।]+$/,'').replace(/\s+/g,' ')
const allowed=new Set(['volume','service','youtube','onlyApp','github','whatsapp','app','media','scroll','browser','site','help','diagnostics','settings','time','news','compose','greet'])
function permitted(raw,dest){
 if(typeof raw!=='string'||typeof dest!=='string'||raw.length>90||dest.length>100||key(raw).length<3||!key(dest))return false
 const [a]=parse(raw),[b,mode]=parse(dest)
 if(!['unknown','installed'].includes(a))return false
 if(/(?:message|whats|contact|send |मैसेज|भेज|संदेश)|\d{5}/i.test(raw))return false
 return allowed.has(b)||(b==='camera'&&mode!=='capture')
}
function fixes(root){
 const file=path.join(root,'voice-corrections.json')
 let map=new Map()
 try{map=new Map(JSON.parse(fs.readFileSync(file,'utf8')).filter(([raw,dest])=>permitted(raw,dest)))}catch{}
 return {
  match(text){return map.get(key(text))||text},
  async save(raw,dest){
   if(!permitted(raw,dest))throw Error('Choose a simple command such as Volume down, Open camera or Open YouTube app.')
   const updated=new Map(map)
   updated.set(key(raw),dest.trim())
   if(updated.size>80)updated.delete(updated.keys().next().value)
   await fs.promises.writeFile(file,JSON.stringify([...updated]),{mode:0o600})
   map=updated
  },
  async clear(){await fs.promises.rm(file,{force:true});map.clear()}
 }
}
module.exports={fixes,permitted}

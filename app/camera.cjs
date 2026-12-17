const fs=require('node:fs/promises')
const {randomUUID}=require('node:crypto')
const path=require('node:path')
function cameraCommand(s){
 const t=s.toLowerCase().trim().replace(/[.?!।]+$/,'').replace(/^(?:please |can you |could you )/,'').replace(/\b(?:my|the|a|one|laptop|windows|web|front|riva|please) |मेरी |मेरा |एक /g,'').replace(/वेबकैम|कैमरा|कैमरे|केमरा|webcam|camera app|कैमरा ऐप/g,'camera').replace(/\s+/g,' ').trim().replace(/^camera (close|open|stop|start) camera$/,'$1 camera')
 if(/^(?:(?:open|launch|start|turn on|ओपन|खोलो|चालू करो) camera|camera(?: kholo| khol do| chalu karo| on karo| खोलो| खोल दो| ओपन करो| चालू करो| on)?)$/.test(t))return ['camera','open']
 if(/^(?:(?:stop|close|quit|turn off|क्लोज़?|बंद करो) camera|camera(?: ko| को)? (?:close|close karo|close kro|off|off karo|stop|band(?:h)?(?: ka?r[oau]| ka?r do)?|बंद|बंद करो|बंद कर दो|बन्द करो|क्लोज़? करो))$/.test(t))return ['camera','close']
 if(/^(?:(?:click|take|capture|snap|shoot|क्लिक|खींचो) (?:picture|photo|pic|selfie|फोटो|फ़ोटो|पिक्चर|सेल्फी)|(?:camera se |camera से )?(?:picture|photo|pic|selfie|फोटो|फ़ोटो|पिक्चर|सेल्फी) (?:click|click ka?ro|lo|le lo|khincho|kheecho|खींचो|खिंचो|खींच लो|लो|ले लो|क्लिक करो))$/.test(t))return ['camera','capture']
 return null
}
async function savePhoto(root,bytes,nativeImage){
 if(!(bytes instanceof Uint8Array)||bytes.byteLength<100||bytes.byteLength>8*1024*1024||bytes[0]!==255||bytes[1]!==216)throw Error('Invalid camera frame.')
 const image=nativeImage.createFromBuffer(Buffer.from(bytes))
 const size=image.getSize()
 if(image.isEmpty()||size.width>4096||size.height>4096)throw Error('No valid camera frame yet.')
 const folder=path.join(root,'RIVA')
 await fs.mkdir(folder,{recursive:true})
 if((await fs.lstat(folder)).isSymbolicLink())throw Error('Choose a local Pictures folder.')
 const file=path.join(folder,'Photo-'+new Date().toISOString().replace(/[:.]/g,'-')+'-'+randomUUID().slice(0,8)+'.jpg')
 const jpeg=image.toJPEG(93)
 await fs.writeFile(file,jpeg,{flag:'wx'})
 if((await fs.stat(file)).size!==jpeg.length)throw Error('Photo save incomplete.')
 return file
}
module.exports={cameraCommand,savePhoto}

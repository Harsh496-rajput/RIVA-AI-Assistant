// Display only. The original transcript is used for routing and exact message drafts.
const {labels}=require('./commands.cjs')
const parse=require('./parse.cjs')
const script=/[\u0900-\u097f]/
const title=s=>s[0].toUpperCase()+s.slice(1)
function display(raw){
 if(!script.test(raw))return raw
 const [kind,q,b]=parse(raw)
 const simple={news:'Read the news',greet:'Hello',screen:'Read my screen',time:'Show the date and time',help:'Show commands',
  diagnostics:'Check my PC',windows:'List open apps',compose:'New WhatsApp message',interrupt:'Stop',explore:'Explore GitHub projects',
  whatsapp:'Open WhatsApp',youtube:'Open YouTube',github:'Open GitHub'}
 if(kind==='camera')return q==='capture'?'Take a picture':title(q)+' camera'
 if(kind==='website')return 'Create a website in VS Code'
 if(simple[kind])return simple[kind]
 if(['app','service','onlyApp','browser'].includes(kind))return 'Open '+labels[q]+(kind==='onlyApp'?' app':'')
 if(kind==='window')return title(b)+' '+(labels[q]||'last window')
 if(kind==='closeBrowser')return 'Close '+labels[q]
 if(kind==='volume')return ({down:'Lower volume by '+b+'%',up:'Raise volume by '+b+'%',set:'Set volume to '+b+'%',read:'Check volume',mute:'Mute',unmute:'Unmute'})[q]
 if(kind==='site')return 'Open '+(labels[q]||q)+' in '+labels[b]
 if(kind==='media')return title(q)+' playback'
 if(kind==='folder')return 'Open '+q
 if(kind==='scroll')return q>0?'Scroll down':'Scroll up'
 if(kind==='project')return 'Create Python project '+q+' in VS Code'
 if(kind.startsWith('music'))return 'Play '+(script.test(q)?'music':q)+' on YouTube'+(kind==='musicApp'?' app':'')
 if(kind==='tab')return title(q)+' tab'
 if(kind==='ask')return 'Ask RIVA'
 if(kind==='search')return 'Search Google'
 if(['draft','webDraft','recipient'].includes(kind))return 'WhatsApp message'
 return raw
}
module.exports=display

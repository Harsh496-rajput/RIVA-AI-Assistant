// Short built-in commands take precedence over broad keyword matching.
// Never interpret the body of a message, a search or a question as a PC command.
const {catalog}=require('./apps.cjs')
const labels={...Object.fromEntries(Object.entries(catalog).map(([k,v])=>[k,v[0]])),
 code:'VS Code',notepad:'Notepad',paint:'Paint',calc:'Calculator',files:'File Explorer',settings:'Settings',
 chrome:'Google Chrome',msedge:'Microsoft Edge',word:'Word',excel:'Excel',powerpoint:'PowerPoint',riva:'RIVA'}
const aliases={
 'chrome browser':'chrome','edge browser':'msedge','microsoft edge browser':'msedge','google chrome browser':'chrome','yt':'youtube','you tube':'youtube','यू ट्यूब':'youtube','यूट्यूब':'youtube','यूट्यूब एप':'youtube','यूट्यूब ऐप':'youtube','यूटुब':'youtube',
 'whats app':'whatsapp','what’s app':'whatsapp',"what's app":'whatsapp','व्हाट्सएप':'whatsapp','व्हाट्सऐप':'whatsapp','व्हाट्सएप्प':'whatsapp','व्हाट्स ऐप':'whatsapp','वॉट्सऐप':'whatsapp','वाट्सएप':'whatsapp','वाट्सऐप':'whatsapp','व्हाट्सएप डेस्कटॉप':'whatsapp',
 'क्रोम':'chrome','गूगल क्रोम':'chrome','edge':'msedge','एज':'msedge','माइक्रोसॉफ्ट एज':'msedge','microsoft soft edge':'msedge','ms edge':'msedge','my crow soft edge':'msedge',
 'vs code':'code','v s code':'code','vscode':'code','visual studio code':'code','वी एस कोड':'code','वीएस कोड':'code',
 'git hub':'github','गिटहब':'github','गिट हब':'github','calculator':'calc','कैलकुलेटर':'calc','नोटपैड':'notepad','एक्सप्लोरर':'files','explorer':'files','file manager':'files','सेटिंग':'settings','पेंट':'paint','स्पॉटिफाई':'spotify','रीवा':'riva',
 'google drive':'drive','google maps':'maps','microsoft word':'word','microsoft excel':'excel','power point':'powerpoint','microsoft powerpoint':'powerpoint'
}
for(const [key,name] of Object.entries(labels)){
 aliases[key]=key;aliases[name.toLowerCase()]=key
}
function appKey(raw){
 const s=raw.toLowerCase().trim().replace(/^(?:the |my )/,'').replace(/ (?:app|application|ऐप|एप|window|विंडो)$/,'')
 return Object.hasOwn(aliases,s)?aliases[s]:null
}
const digits=s=>s.replace(/[०-९]/g,d=>String('०१२३४५६७८९'.indexOf(d)))
const words={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100,'one hundred':100,'बीस':20,'तीस':30,'चालीस':40,'पचास':50,'साठ':60,'सत्तर':70,'अस्सी':80,'नब्बे':90,'सौ':100}
function volume(s){
 if(/^(?:unmute|un mute|अनम्यूट|अन म्यूट|mute hatao|आवाज़ चालू)(?: my| the)?(?: audio| sound| system| speaker| volume| speakers| laptop| pc| karo| करो)?$/.test(s))return ['volume','unmute',0]
 if(/^(?:mute|म्यूट)(?: my| the)?(?: audio| sound| system| speaker| volume| speakers| laptop| pc| karo| करो)?$/.test(s))return ['volume','mute',0]
 if(!/\b(volume|volum|sound|audio|awaaz|awaz|aawaz|awaj)\b|[वब][ॉोाै]?ल्?य[ूु]म|आवा[जज़]|आवाज़|साउंड/.test(s))return null
 if(/\bunmute\b|अनम्यूट|म्यूट हट/.test(s))return ['volume','unmute',0]
 if(/\bmute\b|म्यूट/.test(s))return ['volume','mute',0]
 if(/\b(get|current|check|what|show|kitna|batao)\b|कितन|बताओ/.test(s))return ['volume','read',0]
 const down=/\b(down|reduce|decrease|lower|quieter|kam|kum|kaam|ghata|ghatao|slow|kamm|kamkaro)\b|कम|घटा|धीम/.test(s)
 const up=/\b(up|raise|increase|louder|badha|badhao|badhaao|badao|tez|jyada|zyada|full|max)\b|बढ़|बढ|बड़ा|तेज|ज़्यादा|फुल/.test(s)
 if(up&&down)return ['unknown']
 const match=digits(s).match(/-?\d+/g)
 if(match?.length>1||/\d[.]\d/.test(s))return ['unknown']
 const tokens=s.replace(/\bone hundred\b/g,'hundred').replace(/-/g,' ').split(' ').filter(k=>Object.hasOwn(words,k)).map(k=>words[k])
 if(tokens.length>2||(tokens.length===2&&(tokens[0]<20||tokens[0]>=100||tokens[0]%10||tokens[1]>9)))return ['unknown']
 const named=tokens.reduce((a,b)=>a+b,0)
 const n=match?Number(match[0]):tokens.length?named:/\b(?:full|max)\b|फुल/.test(s)?100:null
 if(n!==null&&(n<0||n>100))return ['unknown']
 if(n!==null&&(!up&&!down||/\b(?:to|set|max|full)\b|फुल|सेट/.test(s)))return ['volume','set',n]
 return down||up?['volume',down?'down':'up',n??10]:['volume','read',0]
}
const wa=/(?:whats?[’']?s?\s*app|व्हाट्स\s*ए[पप्]+|व्हाट्स\s*ऐप|वॉट्सऐप|वाट्सएप|वाट्सऐप|वॉट्सएप|वाट्स ऐप)/i
function message(raw){
 const m=raw.match(wa)
 const base=m?raw.slice(0,m.index)+'WhatsApp'+raw.slice(m.index+m[0].length):raw
 const s=base.replace(/^((?:open )?WhatsApp) (?:app|application|ऐप|एप) /i,'$1 ').replace(/^(?:open\s+)?WhatsApp\s+(?:kholo|खोलो|open)\s+(?:and|aur|और)\s+/i,'WhatsApp ')
 const clean=t=>t.trim().replace(/^[, :]+|[, .?!।]+$/g,'').trim()
 function result(who,body=''){
  const name=clean(who).replace(/\s+(?:ko|को)$/i,'').trim()
  const text=body.replace(/^[\s,:–]+/,'').trim()
  if(/\s(?:par|pe|पर|पे|mein|में)\s/i.test(name))return ['compose']
  if(!name||name.length>90||/^(?:a|to|ko|को|on|par|pe|पर|पे|message|msg|WhatsApp|karo|करो|करना|bhejo)$/i.test(name))return ['compose']
  return !text||/^[.!?।]+$/.test(text)?['recipient',name]:['draft',name,text]
 }
 if(/^whatsapp web\s+[^:]+:/i.test(s))return null
 if(/^(?:(?:send |bhejo )?(?:a )?(?:whatsapp )?(?:msg|message|text|मैसेज|मेसेज|संदेश)(?: (?:karo|kro|kar do|bhejo|करो|करा|कर दो|भेजो|on whatsapp))?|whatsapp (?:par|pe|पर|पे) (?:msg|message|संदेश|मैसेज|मेसेज)(?: karo| करो| भेजो)?)[.!?।]*$/i.test(s))return ['compose']
 let a=s.match(/^send (?!a WhatsApp )(.+?) (?:a )?WhatsApp (?:message|msg|text)(?:\s+(?:saying|that))?(.*)$/i)
 if(a)return result(a[1],a[2])
 a=s.match(/^(?:send (?:a )?)?(?:message|msg|text|मैसेज|मेसेज|संदेश)(?: to)?\s+(.+?)\s+(?:on|via|using|पर|पे)\s+WhatsApp\b(.*)$/i)
 if(a)return result(a[1],a[2].replace(/^[\s,]*(?:saying|that|कि)\s+/i,''))
 a=s.match(/^(?:WhatsApp (?:par|pe|पर|पे|mein|me|में|मैं) )?(.+?)\s+(?:ko|को)\s+(?:WhatsApp (?:par|pe|पर|पे|mein|में) )?(?:msg|message|मैसेज|मेसेज|संदेश)(?:\s+(?:kar do|karo|kro|bhejo|करो|कर दो|भेज दो|भेजो|करा))?(.*)$/i)
 if(a)return result(a[1].replace(/^WhatsApp\s+/i,''),a[2].replace(/^\s+(?:ki|कि|saying)\s+/i,''))
 a=s.match(/^(?:(?:open )?WhatsApp(?:\s+(?:par|pe|पे|पर|and|mein|में))?\s+)?(?:send\s+)?(?:a\s+)?(?:WhatsApp\s+)?(?:msg|message|text|मेसेज|मैसेज|संदेश)\s+(?:(?:to|karo|kro|bhejo|करो|भेजो)\s+)?(.+?)$/i)
 if(a){
  const parts=a[1].split(/\s*(?::|,\s+|\s+saying\s+|\s+that\s+|\s+कि\s+)\s*/i)
  if(parts.length>1){const separator=a[1].slice(parts[0].length).replace(/^\s*(?::|,|saying\b|that\b|कि)\s*/i,'');return result(parts[0],separator)}
  return result(a[1])
 }
 if(m&&/^WhatsApp\s+/i.test(s)){
  a=s.match(/^WhatsApp\s+(?:(?:par|pe|पर|पे)\s+)?([^:]+?)\s*(?::|\s+(?:ko|को)\s+)\s*(.*)$/i)
  if(a)return result(a[1],a[2])
 }
 return null
}
const yt=/\b(?:y\s*t|you[ -]?tube)\b|यू\s*ट्यूब|यूट्युब|यूटुब|यूटिएब|यू टृब|यूटी|वाई टी/i
function device(raw){
 const base=raw.trim().replace(/^(?:(?:please|can you|could you|प्लीज|प्लीज़)\s+)/i,'')
 const s=base.toLowerCase().replace(/[.!?।]+$/,'').replace(/[,]+/g,' ').replace(/\s+/g,' ').trim()
 if(/^(?:search |खोजो |सर्च |google search |ask |पूछो )/.test(s))return null
 if(/^(?:don't|do not|never|dont|no |मत |नहीं )/.test(s))return ['unknown']
 if(/^whats\s*app web\s+[^:]+:/i.test(base))return null
 if(/^(?:whats\s*app|व्हाट्सएप|व्हाट्सऐप|वाट्सऐप)\s+[^:]+:/i.test(base)&&!/^(?:whats\s*app|व्हाट्सएप|व्हाट्सऐप|वाट्सऐप)\s+(?:message|msg|text|मैसेज|संदेश|par|pe|पर|पे|and)\s/i.test(base)){
  const [,name,body]=base.match(/^\S+(?:\s+app)?\s+([^:]+):\s*([\s\S]*)$/i)||[]
  if(name)return body?['draft',name.trim(),body.trim()]:['recipient',name.trim()]
 }
 if(/^(?:open |ओपन )?(?:whats\s*app|व्हाट्सएप|व्हाट्सऐप) (?:and |और )?(?:send (?:a )?)?(?:message|msg|मैसेज|मेसेज)(?: to)?[.!?।]*$/i.test(base))return ['compose']
 const msg=message(base)
 if(msg)return msg
 if(/\b(?:never|dont|don't|not|nahi|mat|delete|remove|erase|uninstall|pay|send)\b|मत |नहीं|डिलीट/.test(s))return ['unknown']
 const camera=require('./camera.cjs').cameraCommand(s)
 if(camera)return camera
 if(/(?:वेबसाईट|वेब साइट|वेबसाइट|website|site bana|3d site|portfolio|पोर्टफोलियो|पोर्टफोलिओ|website|web ?page|web ?site|landing page|वेबसाइट|वेबसाइत|वेब साइट|वेब पेज)/i.test(s)&&/\b(?:make|generate|build|design|create|develop|write|bana|banao|bna|bnao|banado|banakar|chahiye|chahie|need|want)\b|बना|बनाओ|चाहिए|डिजाइन/.test(s)){
  return ['website',base]
 }
 const act=s.replace(/(?:\s+)(?:band|bund|bnd|बंद|बन्द)$/,' close').replace(/\b(?:ba?nd(?:a|h)?|bund)\s*(?:ka?r[oau]|ka?r (?:do|de)|kro)\b|बन्द कर दो|बंद कर दो|बन्द करो|बंद करो|बंद करदो|बंद कर|क्लोज़? करो|क्लोज़?|close karo|close kro|close it$|shut down/g,'close').replace(/मिनिमाइज़? करो|minimize karo/g,'minimize').replace(/मैक्सिमाइज़? करो|maximize karo/g,'maximize')
 if(/^(close (?:the )?(?:current |this )?tab|tab close|टैब close)$/.test(act))return ['tab','close']
 const before=act.match(/^(close|quit|exit|minimize|maximize|restore|focus|switch to|show) (.+)$/)
 const after=act.match(/^(.+?)(?: ko| को)? (close|quit|minimize|maximize|restore|focus)$/)
 if(before||after){
  const [v,target]=before?[before[1],before[2]]:[after[2],after[1]]
  const mode=/quit|exit|close/.test(v)?'close':/switch to|show/.test(v)?'focus':v
  const key=appKey(target)
  if(key&&mode==='close'&&['chrome','msedge'].includes(key))return ['closeBrowser',key]
  if(key)return ['window',key,mode]
  if(/^(?:it|this|last app|last window|last|this app|isko|इसे|इसको|ये)$/.test(target))return ['window','last',mode]
  if(/^(?:music|song|gaana|gana|गाना|वीडियो|video|म्यूजिक)$/.test(target))return ['media','pause']
  if(mode==='close'&&/^[\p{L}\p{N} .+()&_-]{2,64}$/u.test(target)&&!/^(?:all|everything|windows|laptop|computer|pc|system|other|every)\b| and | aur | सभी/u.test(target))return ['namedWindow',target,mode]
  if(mode==='close'||mode==='minimize'||mode==='maximize'||mode==='restore')return ['unknown']
 }
 if(/^(?:close|band kro|band kr do|band karo|बंद करो|बंद कर दो|बन्द करो)$/.test(s))return ['window','last','close']
 if(/^(?:next|previous|skip|अगला|पिछला)(?: song| track| video| गाना| वीडियो)?(?: चलाओ)?$/.test(s))return ['media',/previous|पिछला/.test(s)?'previous':'next']
 if(/^(?:play pause|toggle playback|pause or play)$/.test(s))return ['media','toggle']
 if(/^forget voice corrections$/.test(s))return ['forgetCorrections']
 if(/^(?:help|commands|show commands|what can you do|कमांड दिखाओ)$/.test(s))return ['help']
 if(/^(?:test pc|check my pc|diagnostics|check pc)$/.test(s))return ['diagnostics']
 if(/^(?:list windows|open windows list|show windows|kaun se apps khule hain|list open apps)$/.test(s))return ['windows']
 if(/^(?:go back|back|go forward|forward|reload|refresh|refresh page|previous tab|next tab|new tab)$/.test(s))return ['tab',s.replace('go ','').replace('refresh page','reload').replace('refresh','reload')]
 if(/^(?:open |show )?(?:bluetooth|wi-?fi|sound|display|battery|network|microphone|camera|volume mixer|windows update|personalization)(?: settings| kholo| खोलो)?$/.test(s))return ['settings',s.replace(/^(open |show )/,'').replace(/ (settings|kholo|खोलो)$/,'').replace('wi-fi','wifi')]
 if(/^(?:आवाज|आवाज़|volume) (?:on|chalu|चालू)(?: करो| karo)?$/.test(s))return ['volume','unmute',0]
 if(/^(?:mute|unmute|un mute|म्यूट|अनम्यूट|आवाज़|mute hatao|अन म्यूट|(?:(?:my|the|system|laptop|pc|computer|speaker|windows|master|media|mera|meri|mere|ka|ki|mein|pe|मेरे|मेरी|लैपटॉप|का|की|सिस्टम) )*(?:volum|sound|audio|awa|aaw|[वब][ॉोाै]?ल|आवा|साउंड)|turn |reduce |lower |decrease |increase |raise |set |check |current |get |change |show |what is |kam |badha|कम |बढ़|सेट )/.test(s)){
  const a=volume(s)
  if(a)return a
 }
 if(yt.test(s)){
  if(/\b(?:close|quit|band|bnd|bandh)\b|बंद|बन्द|क्लोज/.test(s))return ['unknown']
  const t=s.replace(yt,'youtube').replace(/youtube (?:ऐप|एप|आप|application|app)/u,'youtube app')
  const explicitApp=/youtube app|\bapp (?:mein|me|में|pe|par)|(?:ऐप|एप) (?:में|पर)/.test(t)
  const browser=/\bchrome\b|क्रोम/.test(t)?'chrome':/\bedge\b|एज/.test(t)?'msedge':null
  if(explicitApp&&browser)return ['unknown']
  if(/\b(?:pause|stop|resume)\b|रोक दो/.test(t))return ['media',t.includes('resume')?'play':'pause']
  if(/\b(?:play|bajao|chalao|chlao|sunao)\b|चलाओ|बजाओ|सुनाओ|प्ले/.test(t)){
   const query=t.replace(/(?:\b(?:on|in|using|via|me|mein|pe|par) (?:the )?)?(?:youtube(?: app)?|(?:google )?chrome|(?:microsoft )?edge)(?: में| पर| पे| me\b| mein\b| pe\b| par\b)?/g,' ').replace(/\b(?:open|and|play|kholo|chalao|chlao|sunao|bajao|aur|please)\b|खोलो|और|चलाओ|बजाओ|सुनाओ|प्ले करो|प्ले/g,' ').replace(/\s+/g,' ').trim()
   if(query)return explicitApp?['musicApp',query]:browser?['musicBrowser',query,browser]:['music',query]
  }
  if(explicitApp)return ['onlyApp','youtube']
  if(/^(?:open |launch |start )?youtube(?: kholo| खोलो| chalao| चलाओ)?$/.test(t))return ['youtube']
  if(browser&&/\b(?:yt|y t)\b/.test(s)&&/open|kholo|खोलो/.test(s))return ['site','youtube',browser]
 }
 if(/^(?:open|launch|start) .+ app$/.test(s)){
  const k=appKey(s.replace(/^(?:open|launch|start) /,''))
  if(k&&Object.hasOwn(catalog,k))return ['onlyApp',k]
 }
 const single=s.replace(/^(?:open|launch|start|ओपन) /,'').replace(/ (?:kholo|खोलो|khol do|खोल दो|open karo)$/,'')
 const target=appKey(single)
 if(target&&target!=='riva'){
  if(Object.hasOwn(catalog,target))return / (?:app|application|ऐप|एप)$/.test(single)?['onlyApp',target]:['youtube','github','whatsapp'].includes(target)?[target]:['service',target]
  if(['msedge','chrome'].includes(target))return ['browser',target]
  if(['word','excel','powerpoint'].includes(target))return ['installed',labels[target]]
  return ['app',target]
 }
 if(/\b(?:close|quit|bnd|band|bandh)\b|बंद|बन्द|क्लोज/.test(s))return ['unknown']
 if(wa.test(s)&&/message|मैसेज|मेसेज|msg|संदेश/.test(s)&&!/^whatsapp web /.test(s))return ['compose']
 return null
}
module.exports={device,labels,appKey}

const patterns=[
 [/^(?:undo|अनडू|वापस पहले जैसा)(?: करो| karo)?$/i,'key','undo'],
 [/^(?:redo|रीडू)(?: करो| karo)?$/i,'key','redo'],
 [/^(?:copy|कॉपी)(?: करो| karo)?$/i,'key','copy'],
 [/^(?:paste|पेस्ट)(?: करो| karo)?$/i,'key','paste'],
 [/^(?:close (?:the |current |this )?app|(?:ये|यह|इस|ye|is) (?:app|ऐप)(?: को| ko)? (?:बंद करो|band karo))$/i,'key','close app'],
 [/^(?:open (?:a )?(?:new )?(?:chrome )?tab|(?:chrome|क्रोम)(?: का| ka| में| mein| me)? (?:new |नया |naya )?(?:tab|टैब)(?: खोलो| kholo| खोल दो)?|(?:नया|naya) (?:टैब|tab) (?:खोलो|kholo))$/i,'tab','new tab'],
 [/^(?:open (?:the )?previous tab|(?:पिछला|pichla) (?:tab|टैब)(?: खोलो| kholo)?)$/i,'tab','previous tab'],
 [/^(?:open (?:the )?next tab|(?:अगला|agla) (?:tab|टैब)(?: खोलो| kholo)?)$/i,'tab','next tab'],
 [/^(?:इस |ye |is )?(?:tab|टैब)(?: को| ko)? (?:बंद करो|band karo)$/i,'tab','close'],
 [/^(?:pause|पॉज़|पॉज)$/i,'media','pause'],
 [/^(?:resume|रिज्यूम|फिर चलाओ)$/i,'media','play'],
 [/^(?:share (?:my )?screen|start (?:screen )?sharing|screen share karo|स्क्रीन शेयर करो)$/i,'share'],
 [/^(?:stop sharing|stop screen share|sharing band karo|शेयरिंग बंद करो|स्क्रीन शेयर बंद करो)$/i,'unshare'],
 [/^(?:debug (?:my |this )?code|find (?:the )?error|check (?:this |my )?code|code me(?:in)? (?:kya |kaha )?error hai|(?:इस )?(?:कोड|code) में .*?(?:एरर|error|गलती).*|error batao|इसे समझाओ)$/i,'debug'],
 [/^(?:fix (?:it|this|my code|the error)|ise thik karo|isko thik karo|इसे ठीक करो|सुधार दो|कोड ठीक करो)$/i,'repair'],
 [/^(?:take (?:a )?screenshot|screenshot(?: lo)?|स्क्रीनशॉट लो)$/i,'shot'],
 [/^(?:start coding mode|coding mode(?: shuru karo| शुरू करो)?|कोडिंग मोड शुरू करो)$/i,'coding'],
 [/^(?:start dictation|type what i say|जो मैं बोलूँ वो टाइप करो|dictation mode)$/i,'dictate'],
 [/^(?:stop listening|mic off|सुनना बंद करो|माइक बंद करो|sunna band karo)$/i,'micOff'],
 [/^(?:switch to whatsapp|whatsapp (?:par|pe|पर) (?:switch karo|स्विच करो))$/i,'window','whatsapp','focus']
]
function match(s,parse){
 const t=s.trim().replace(/[.!?।]+$/,'').replace(/^(?:please |could you |can you |प्लीज )/i,'')
 if(/^(?:don't|never|do not|मत |नहीं )/i.test(t))return ['unknown']
 for(const [re,...cmd] of patterns)if(re.test(t))return cmd
 if(require('./camera.cjs').cameraCommand(t))return
 if(/^(?:whats\s*app|message|send|remember|search|ask|google|मैसेज|व्हाट्स|सर्च)/i.test(t))return
 const type=t.match(/^(?:type|टाइप करो|likho)[: ]+(.+)$/i)
 if(type)return ['key','type',type[1]]
 const click=t.match(/^(?:click (?:on )?(?:the )?|क्लिक करो )(.{1,75}?)(?: button| बटन)?$/i)||t.match(/^(.{1,75}?) (?:पर क्लिक करो|pe click karo)$/i)
 if(click&&!/^(?:a |the )?(?:picture|photo|image|selfie|फोटो|तस्वीर)$/i.test(click[1]))return ['key','click',click[1]]
 if(/^(?:open |खोलो )?(?:it |this |इसमें |isme |ismein )?(?:github|youtube|गिटहब|यूट्यूब)(?: in it| in this| खोलो| kholo)$/i.test(t))return [/git|गिट/i.test(t)?'github':'youtube']
 if(/^(?:open |show )?(?:my |the |mere |मेरे )?(?:laptop|लैपटॉप|pc|computer)(?: की| का| ki| ka)? (?:settings?|सेटिंग्स?)(?: खोल दो| खोलो| kholo| khol do)?$/i.test(t))return ['app','settings']
 if(/(?:website|पोर्टफोलियो|portfolio|वेबसाइट|python|पाइथन|message|whats|मैसेज|संदेश|व्हाट्स)/i.test(t))return
 if(/^(?:open youtube and play|youtube खोलो और)/i.test(t))return
 const steps=t.split(/\s+(?:and then|then|और फिर|फिर|aur phir|and|aur|और)\s+/i)
 if(steps.length>1&&steps.length<=5&&/^(?:open|launch|start|खोलो|chrome|क्रोम|notepad|volume)/i.test(t)){
  const cmds=steps.map(x=>parse(x))
  if(cmds.every(c=>['browser','site','app','settings','folder','github','youtube','volume','music','tab'].includes(c[0])&&c[1]!=='close'))return ['sequence',steps]
 }
}
module.exports=match

function parse(raw){
 const s=raw.trim().replace(/^(?:hey |हे )?(?:riva|reeva|रीवा|रिवा)[, ]+/i,'').trim()
 if(/^(?:(?:hey|हे|है)\s+)?(?:riva|reeva|रीवा|रिवा)(?:[, ]*(?:h+m+|हम्म))?[.!?। ]*$/i.test(raw.trim()))return ['greet','hello']
 if(/^(?:forget my profile|मेरी प्रोफाइल भूल जाओ|meri profile bhool jao)[.!?।]*$/i.test(s))return ['clearProfile']
 const routine=s.match(/^(save routine|run routine|routine chalao|रूटीन चलाओ) ([\p{L}\p{M}\d _-]{1,30})(?::\s*(.+))?$/iu)
 if(routine)return [routine[1].toLowerCase()==='save routine'?'saveRoutine':'runRoutine',routine[2].trim().toLowerCase(),routine[3]||'']
 const pref=s.match(/^(?:remember (?:my )?|याद रखो |yaad rakho )(name|education|music|नाम|पढ़ाई|naam|पसंद)(?: is| hai| है)?[: ]+(.{1,100})$/i)
 if(pref)return ['remember',/name|नाम|naam/i.test(pref[1])?'name':/education|पढ़ाई/i.test(pref[1])?'education':'music',pref[2]]
 const ask=s.match(/^(?:ask|सवाल|पूछो)[: ]+(.+)/i)
 if(ask)return ['ask',ask[1]]
 const query=s.match(/^(?:search|google search|सर्च|खोजो)[: ]+(.+)/i)
 if(query)return ['search',query[1]]
 const v7=require('./v7.cjs')(s,parse);if(v7)return v7
 const custom=require('./commands.cjs').device(s)
 if(custom)return custom
 const service=require('./apps.cjs').parseService(s)
 if(service)return service
 const routed=require('./actions.cjs').route(s)
 if(routed)return routed
 const w=/whats\s*app|वॉट्सऐप|व्हाट्सएप|व्हाट्सऐप|वाट्सएप|वाट्सऐप/i
 const m=s.match(/^(?:open\s+)?(?:whats\s*app|वॉट्सऐप|व्हाट्सएप|व्हाट्सऐप|वाट्सएप|वाट्सऐप)\s*(?:(?:par|pe|पर|पे|and|open|kholo|खोलो)\s+)*(?:(?:message|msg|मैसेज|संदेश)(?: to)?\s+)?([^:]+?)\s*(?::|\s+(?:ko|को)\s+(?:(?:message|msg|मैसेज|संदेश)(?: karo| करो)?\s+)?)\s*(.+)$/i)
 if(m)return ['draft',m[1].trim(),m[2].trim()]
 if(!w.test(s)){
 const direct=require('./intents.cjs').intent(raw)
 if(direct)return direct
 }
 if(w.test(s))return /^(?:open |launch |ओपन )?(?:whats\s*app|वॉट्सऐप|व्हाट्सएप|व्हाट्सऐप|वाट्सएप|वाट्सऐप)(?: kholo| खोलो| खोल दो)?[.?!।]*$/i.test(s)?['whatsapp']:['unknown']
 if(/delete|pay\b|remove|send\b|भेज|डिलीट|हटा|खरीद|पेमेंट|purchase|post\b/i.test(s))return ['unknown']
 if(/read (?:my |the )?screen|screen (?:padho|padh do|read)|स्क्रीन पढ़/i.test(s))return ['screen']
 if(/^(?:time|date|samay|समय|what time is it|time batao|कितने बजे)[?.। ]*$/i.test(s))return ['time']
 for(const [name,re] of Object.entries({downloads:/downloads|डाउनलोड्स/i,documents:/documents|डॉक्यूमेंट्स/i,pictures:/pictures|पिक्चर्स/i,desktop:/desktop folder/i}))if(re.test(s))return ['folder',name]
 if(/news|समाचार|खबर|ख़बर|न्यूज़|न्यूज/i.test(s))return ['news']
 for(const [k,r] of Object.entries({paint:/paint|पेंट/i,settings:/settings|सेटिंग/i,notepad:/notepad|नोटपैड/i,calc:/calculator|कैलकुलेटर/i,files:/file explorer|फाइल एक्सप्लोरर/i,code:/vs code|वीएस कोड/i,chrome:/chrome|क्रोम/i}))if(r.test(s))return ['app',k]
 const installed=s.match(/^(?:open|launch|start|ओपन) ([\p{L}\p{N} .+()&_-]{2,64})[.!?।]?$/iu)||s.match(/^([\p{L}\p{N} .+()&_-]{2,64}) (?:kholo|खोलो|khol do|खोल दो)[.!?।]?$/iu)
 if(installed&&!/&&|\.(exe|ps1|bat|cmd|com|lnk)\b/i.test(installed[1])&&!/\b(?:and|then|aur|with|on|in|using|or|cmd|powershell|terminal|regedit|uninstall|delete|remove|setup)\b|और|फिर/i.test(installed[1]))return ['installed',installed[1].replace(/[.]+$/,'').trim()]
 return ['unknown']
}
module.exports=parse

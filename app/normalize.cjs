// Narrow speech-only corrections. Never edit names, messages or queries.
module.exports=function normalize(s){
 const t=s.trim().replace(/[?!।.]+$/,'')
 if(/^(?:whats ?app|youtube|calculator|chrome|edge|notepad|spotify|git ?hub|youtube app),? (?:ba?nd[hau]? ?k[au]?r(?:ov|oh|o|a)?|band kar do|close it)$/i.test(t))return 'Close '+t.replace(/,? (?:ba?nd.*|close it)$/i,'')
 if(/^(?:kroom|croom|krom|chrome),? (?:bandh?u?ka?ro?h?|bandh? karo)$/i.test(t))return 'Close Chrome'
 if(/^(?:[वब][ॉोाै]?ल्?य[ूु]म) पचा[जस] (?:पर्सेंट|परसेंट) करो$/.test(t))return 'Set volume to 50 percent'
 if(/^open ?spo[dt]ify$/i.test(t))return 'Open Spotify'
 if(/^(?:you ?tube|git ?hub|whats ?app)(?: app)? (?:k(h)?[uo]ll?o)$/i.test(t))return 'Open '+t.replace(/ \S+$/,'')
 if(/^(?:open|launch) (?:[gj][ie]t[ -]?h[au]b|[gj]itterb|github)\s*(?:in|on) (?:google )?chrome$/i.test(t))return 'Open GitHub in Chrome'
 if(/^(?:गित आब|गिट हब|गिटहब|गीट हब) (?:ख्रोम|क्रोम) में (?:खुलो|खोलो)$/.test(t))return 'गिटहब क्रोम में खोलो'
 if(/(?:वी ?एस कोड|vs code)/i.test(t)&&!/whats|मैसेज|message/i.test(t))return t.replace(/पाइधन|पाईथन/g,'पाइथन').replace(/पुल्डर/g,'फोल्डर')
 if(/^(?:you ?tube|git ?hub|geet ?hub) (?:kholo|khol[oaw]|kulo|cooler|coolaw|kullor|kolo)$/i.test(t))return (/^you/i.test(t)?'YouTube':'GitHub')+' kholo'
 if(/^open (?:jet|jit|get|git)[ -]?hub$/i.test(t))return 'Open GitHub'
 if(/^(?:gaana|gana) bandh?\s*kar[ou]$/i.test(t)||/^गाना (?:बंद|बन्त|बन्द) करो$/.test(t))return 'गाना बंद करो'
 if(/^[ऀ-ॿ]{1,8},? कैस[ेी] हो$/.test(t))return 'हैलो, कैसी हो?'
 return s
}

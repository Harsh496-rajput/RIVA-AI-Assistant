const hi=s=>/[ऀ-ॿ]|\b(kholo|chalao|kaisi|kaise|karo|sunao|bajao|band|gaana|gana|namaste|aaj|dikhao|roko|batao|tum|ho)\b/i.test(s)
function intent(raw){
 const s=raw.normalize('NFKC').toLowerCase().trim().replace(/^[\s,.!]+|[\s,.!?।]+$/gu,'').replace(/^(?:hey |हे )?(?:riva|reeva|रीवा|रिवा|रीभा)[ ,]+/,'').replace(/^(?:please |can you |could you |प्लीज़ |प्लीज )/,'').replace(/\s+please$/,'').replace(/\s+/g,' ')
 if(/^(?:don't|do not|never|no |मत |नहीं )|\b(?:mat|nahi|nahin)\b|मत खोल|नहीं खोल/.test(s))return ['unknown']
 if(/^(?:(?:hi|hello|hey|हेलो|हैलो|हेल्लो|नमस्ते|namaste)[ ,!]*(?:riva|reeva|रीवा|रिवा)?[ ,!]*)?(?:how are you(?: doing)?|(?:tum |aap )?kais[ei] (?:ho|hain)|(?:आप |तुम )?कैस[ेी] (?:हो|हैं))$/.test(s))return ['greet','well']
 if(/^(hi|hello|hey|हेलो|हैलो|हेल्लो|नमस्ते|namaste)(?:[ ,]+(?:riva|reeva|रीवा|रिवा))?$/.test(s))return ['greet','hello']
 if(/^(?:stop|pause|रुको|बस|स्टॉप)$/.test(s))return ['interrupt']
 if(/^(?:(?:stop|pause|स्टॉप|पॉज|पॉज़)(?: the| my)? (?:song|music|video|youtube|playback|सॉन्ग|म्यूजिक|गाना)|(?:song|music|gaana|gana|youtube|गाना|गाने|म्यूजिक|म्यूज़िक|वीडियो|यूट्यूब) (?:band |pause |stop |बंद |स्टॉप )?(?:karo|kar do|roko|rok do|बंद|करो|कर दो|रोको|रोक दो))$/.test(s))return ['media','pause']
 if(/^(?:(?:resume|continue|unpause)(?: the)?(?: song| music| video| youtube)?|(?:गाना|म्यूजिक|वीडियो|gana|gaana|music) (?:फिर से चलाओ|फिर चलाओ|dobara chalao|resume karo))$/.test(s))return ['media','play']
 const t=s.replace(/git[ -]?hub|गिट ?हब|गिठब|गेटहब/g,'github').replace(/you[ -]?tube|यू ?ट्यूब|यूटुब|यूट्यूब/g,'youtube')
 if(/^(?:(?:open|launch|start|ओपन|खोलो|go to) )?(?:github|youtube)(?: (?:खोलो|खोल दो|ओपन करो|kholo|open karo|khol do|chalao|चलाओ|homepage|home))?$/.test(t))return [t.includes('github')?'github':'youtube']
 if(t.includes('github')&&/explore|browse|tour|show (?:me )?(?:new |trending )?(?:projects|repos)|एक्सप्लोर|प्रोजेक्ट.*दिखा|projects.*dikhao/.test(t))return ['explore']
 if(/^(?:scroll (?:down|up)|नीचे स्क्रॉल करो|ऊपर स्क्रॉल करो)$/.test(s))return ['scroll',/up|ऊपर/.test(s)?-1:1]
 if(/^(?:search|google search|सर्च|खोजो)[: ]/.test(s))return null
 if(/^(?:play |youtube play |open youtube and play |यूट्यूब पर |प्ले |youtube par )/.test(t)||(/youtube|गाना|gaana|gana|music|म्यूजिक/.test(t)&&/play|chalao|bajao|बजाओ|चलाओ|प्ले/.test(t))){
 const q=t.replace(/^(?:open youtube and |youtube (?:par |pe )?|youtube खोलो और |प्ले |play |पर )/,'').replace(/^(?:play |पर |प्ले )/,'').replace(/ (?:on youtube|चलाओ|बजाओ|chalao|bajao|प्ले करो)$/,'').trim()
 return q?['music',q]:['unknown']
 }
 if(/github|youtube/.test(t))return ['unknown']
 return null
}
module.exports={intent,hi}

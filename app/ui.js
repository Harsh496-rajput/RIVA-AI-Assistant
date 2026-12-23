const $=s=>document.getElementById(s),api=window.riva
const icons={mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 11a7 7 0 0 0 14 0 M12 18v4',type:'M4 16L17 3l4 4L8 20l-5 1z M14 6l4 4',pause:'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6 M19 6q6 6 0 12',play:'M7 4l12 8-12 8z',clear:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',stop:'M5 5h14v14H5z',toggle:'M5 9l7 7 7-7',close:'M6 6l12 12M18 6L6 18'}
function icon(id,n=id){$(id).innerHTML='<svg viewBox="0 0 24 24"><path d="'+icons[n]+'"/></svg>'}
for(const n of ['mic','type','pause','clear','stop','toggle'])icon(n)
let composing=false,webOnly=false,opened=false,rec,seq=0,spoken=null,awaitingName=false
function guide(on){document.body.classList.toggle('guide',on)}
function closeLens(){if(typeof releaseCamera==='function')releaseCamera()}
function openPanel(v=true){
 if(!v)closeLens()
 opened=v;document.body.classList.toggle('open',v)
 icon('toggle',v?'close':'toggle');return api.call('resize',v)
}
$('toggle').onclick=()=>openPanel(!opened)
$('type').onclick=()=>{closeLens();guide(false);openPanel();$('draft').focus()}
function newDraft(contact='',body='',web=false){
 $('learn').hidden=true;guide(false);closeLens();composing=true;spoken=null;webOnly=web;awaitingName=!contact
 document.body.classList.add('composing')
 $('contactBox').hidden=false;$('contact').value=contact
 $('draft').value=body;$('draft').placeholder='Speak or type your message…'
 $('run').textContent='Review'
}
$('learn').onclick=()=>{const corrected=$('draft').value.trim();if(!corrected)return status('Type the command you meant, then press Remember.');api.call('learn',corrected)}
function commands(){
 $('learn').hidden=true
 composing=false;webOnly=false;awaitingName=false;spoken=null;guide(false)
 document.body.classList.remove('composing')
 $('contactBox').hidden=true;$('contact').value='';$('draft').value=''
 $('draft').placeholder='Type a command or tap the mic…';$('run').textContent='Run ↵'
}
function cancelDraft(){
 speechSynthesis.cancel();approval(false);api.call('cancel');commands();queue=[]
 status('Cancelled.')
}
$('back').onclick=cancelDraft
$('compose').onclick=()=>{cancelDraft();newDraft();$('contact').focus();status('Say the contact name or type it exactly as saved in WhatsApp.')}
let dictating=false,shared=false,wakeUntil=0,interruption=false;let queue=[], decoding=null,clock=0,muteUntil=0,requesting=false
function indicator(s){if($('state').textContent===s)return;$('state').textContent=s;$('mic').title=s+' • click to '+(rec?'pause':'listen')}
function endMic(){dictating=false;wakeUntil=0;
 seq++;queue=[];requesting=false
 if(rec){
  rec.processor.disconnect();rec.source.disconnect();rec.processor.onaudioprocess=null
  rec.stream.getTracks().forEach(t=>t.stop());rec.ctx.close();rec=null
 }
 $('mic').classList.remove('live','heard');icon('mic');indicator('Mic off')
}
function halt(){if($('setup').open)$('setup').close();cancelMicCheck();commands();closeLens();endMic();decoding=null;speechSynthesis.cancel();icon('pause');approval(false)}
function pump(){
 if(!rec||decoding||!queue.length)return
 const entry=queue.shift()
 decoding=entry;indicator('Recognizing…')
 api.call('voice',{token:entry.token,audio:entry.audio,dictation:composing||dictating}).then(ok=>{
 if(ok===false&&decoding===entry){decoding=null;indicator('Listening');pump()}
 }).catch(()=>{decoding=null;status('Voice engine unavailable.');indicator('Listening')})
}
function segment(audio){
 if(!rec||!$('approval').hidden)return
 if(queue.length>=2)queue.shift()
 queue.push({token:++clock,version:seq,interruptOnly:interruption,audio});pump()
}
function approval(on){$('approval').hidden=!on;document.body.classList.toggle('confirm',on)}
function status(s){$('out').textContent=s||'';$('out').scrollTop=0}
$('cancel').onclick=cancelDraft
$('stop').onclick=()=>{halt();api.call('stop')}
$('clear').onclick=()=>{halt();api.call('clearSession');status('')}
$('quit').onclick=()=>api.call('quit')
$('send').onclick=()=>{
 if($('approval').hidden)return
 approval(false);queue=[];status('Checking chat…');api.call('send')
}
function edited(){
 spoken=null
 if(composing){api.call('cancel');status('Check the name and message, then press Review.')}
 if(!$('approval').hidden){approval(false);api.call('cancel');status('Edited. Review the new draft before sending.')}
}
$('contact').oninput=()=>{edited();awaitingName=!$('contact').value.trim()}
$('draft').oninput=edited
$('contact').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('draft').focus()}}
$('run').onclick=()=>{
 const value=$('draft').value.trim(),s=spoken?.shown===value?spoken.raw:value
 if(!s&&!composing)return
 speechSynthesis.cancel();approval(false);guide(false)
 if(composing){
  const contact=$('contact').value.trim()
  if(!contact){awaitingName=true;$('contact').focus();status('Enter the exact WhatsApp contact first.');return}
  if(!value){$('draft').focus();status('Speak or type your message.');return}
  status('Looking up the exact contact…')
  api.call('compose',{contact,message:value,web:webOnly})
  return
 }
 status('Working…');api.call('run',s)
}
$('draft').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('run').click()}}
document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{
 if(!b.dataset.q.startsWith('Volume')){closeLens();commands();approval(false);api.call('cancel')}
 api.call('run',b.dataset.q)
})
$('rate').oninput=()=>$('speed').textContent=$('rate').value+'×'
$('pause').onclick=()=>{if(speechSynthesis.paused){speechSynthesis.resume();icon('pause')}else if(speechSynthesis.speaking){speechSynthesis.pause();icon('pause','play')}else if($('out').textContent)speak($('out').textContent)}
let speechEpoch=0
function speak(text,fallback){
 speechSynthesis.cancel();icon('pause')
 const hindi=/[ऀ-ॿ]/.test(text),lang=hindi?'hi':'en'
 const voices=speechSynthesis.getVoices().filter(v=>v.localService)
 const matches=voices.filter(v=>v.lang.toLowerCase().startsWith(lang))
 let voice=matches.find(v=>/natural|swara|kalpana|neerja|zira/i.test(v.name))||matches.find(v=>/IN$/i.test(v.lang))||matches[0]
 if(hindi&&!voice&&fallback){voice=voices.find(v=>/^en/i.test(v.lang));text=fallback}
 const u=new SpeechSynthesisUtterance(text)
 u.lang=voice?.lang||(/[ऀ-ॿ]/.test(text)?'hi-IN':'en-IN')
 if(voice)u.voice=voice
 u.rate=Number($('rate').value)
 u.onend=()=>{muteUntil=Date.now()+280;icon('pause')}
 u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))status($('out').textContent+'\nCheck your Windows speech voices.')}
 rec?.gate.reset()
 speechSynthesis.speak(u)
 // A missing voice driver must never block the microphone indefinitely.
 const epoch=++speechEpoch
 setTimeout(()=>{if(speechEpoch===epoch&&speechSynthesis.speaking&&!speechSynthesis.paused)speechSynthesis.cancel()},Math.min(75000,Math.max(9000,text.length*135)))
}
speechSynthesis.getVoices()
$('mic').onclick=async()=>{
 if(rec||requesting){endMic();status('Mic paused. Click the mic to listen again.');return}
 requesting=true;const version=++seq
 indicator('Starting…');let stream,ctx
 try{
 stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}})
 if(version!==seq){stream.getTracks().forEach(t=>t.stop());return}
 ctx=new AudioContext({sampleRate:16000});await ctx.resume()
 if(version!==seq){stream.getTracks().forEach(t=>t.stop());ctx.close();return}
 const source=ctx.createMediaStreamSource(stream),processor=ctx.createScriptProcessor(1024,1,1),gate=new VoiceGate(segment)
 rec={stream,ctx,source,processor,gate}
 processor.onaudioprocess=e=>{
 if(version!==seq)return
 if(speechSynthesis.speaking&&!speechSynthesis.paused)interruption=true
 else if(!gate.live)interruption=false
 if((Date.now()<muteUntil&&!gate.live)||!$('approval').hidden){gate.reset();$('mic').classList.remove('heard');return}
 gate.push(e.inputBuffer.getChannelData(0))
 if($('mic').classList.contains('heard')!==gate.live)$('mic').classList.toggle('heard',gate.live)
 if(!decoding)indicator(gate.live?'Hearing you…':'Listening')
 }
 source.connect(processor);processor.connect(ctx.destination)
 stream.getAudioTracks()[0].onended=()=>{if(version===seq){endMic();status('Mic disconnected.')}}
 $('mic').classList.add('live');icon('mic');indicator('Listening')
 status('Listening until you pause. Say “Hello, how are you?”')
 }catch(e){stream?.getTracks().forEach(t=>t.stop());ctx?.close();rec=null;indicator('Mic off');openPanel();status('Microphone unavailable. '+e.message)}
 finally{if(version===seq)requesting=false}
}
let testStream,testContext,testTimer
function cancelMicCheck(){
 clearTimeout(testTimer);testStream?.getTracks().forEach(t=>t.stop());testStream=null;testContext?.close();testContext=null
}
$('testMic').onclick=async()=>{
 cancelMicCheck();$('soundCheck').textContent='Allow microphone access and speak for 3 seconds.'
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true})
  if(!$('setup').open){stream.getTracks().forEach(t=>t.stop());return}
  cancelMicCheck();testStream=stream;testContext=new AudioContext()
  const analyser=testContext.createAnalyser();testContext.createMediaStreamSource(stream).connect(analyser)
  const data=new Uint8Array(analyser.fftSize);let high=0,start=Date.now()
  const tick=()=>{
   if(testStream!==stream)return
   analyser.getByteTimeDomainData(data)
   high=Math.max(high,...data.map(v=>Math.abs(v-128)))
   if(Date.now()-start<3000){testTimer=setTimeout(tick,60);return}
   cancelMicCheck();$('soundCheck').textContent=high>=4?'Mic signal detected. Mic off.':'Very low signal. Check Windows sound input.'
  };tick()
 }catch{cancelMicCheck();$('soundCheck').textContent='Check Windows microphone access.'}
}
$('testSpeaker').onclick=async()=>{
 const audio=new AudioContext();await audio.resume()
 const osc=audio.createOscillator(),level=audio.createGain();level.gain.value=.08
 osc.connect(level);level.connect(audio.destination);osc.frequency.value=520
 osc.onended=()=>audio.close();osc.start();osc.stop(audio.currentTime+.45)
 $('soundCheck').textContent='Did you hear a tone? If not, check output and volume.'
}
$('skip').onclick=()=>$('basic').click()
$('ai').onclick=()=>{endMic();speechSynthesis.cancel();$('setup').showModal()}
$('done').onclick=()=>{$('token').value='';$('setup').close()}
$('setup').onclose=()=>{cancelMicCheck();$('token').value=''}
$('ollama').onclick=()=>api.call('settingsLink','ollama')
$('router').onclick=()=>api.call('settingsLink',$('provider').value||'router')
$('provider').onchange=()=>{
 const kind=$('provider').value
 $('token').value='';$('model').value='';$('endpoint').value=''
 $('model').hidden=kind==='router';$('endpoint').hidden=kind!=='custom';$('router').hidden=kind==='custom'
 $('terms').textContent=kind==='router'?'Free router with usage limits. Approval required per request.':kind==='gemini'?'Enter your Gemini model ID. Free quotas vary. Charges may apply.':'Use only a trusted endpoint and its own key. Charges may apply.'
}
$('endpoint').oninput=()=>{$('token').value=''}
for(const id of ['basic','local','cloud'])$(id).onclick=async()=>{
 const key=id==='basic'?'':id==='local'?'ollama':$('token').value.trim()
 if(id==='cloud'&&!key){$('token').focus();return}
 $('done').onclick()
 const kind=$('provider').value||'router'
 status(await api.call('provider',id==='cloud'?{kind,key,model:$('model').value.trim(),url:$('endpoint').value.trim()}:key))
}
$('share').onclick=()=>api.call('run',shared?'stop sharing':'share screen')
api.listen(s=>{
 if(s.wizard){openPanel();$('ai').click();return}
 if(s.preview){if(shared){$('liveFrame').src=s.preview;$('liveFrame').hidden=false}return}
 if(s.sharing!==undefined){
  shared=s.sharing;document.body.classList.toggle('sharing',shared)
  $('share').textContent=shared?'Stop sharing':'Share screen'
  if(!shared){$('liveFrame').hidden=true;$('liveFrame').src=''}
 }
 if(s.micOff)endMic()
 if(s.dictate)dictating=true
 let interrupted=false
 if(s.learned)$('learn').hidden=true
 if(s.collapse)return openPanel(false)
 if(s.toggle)return openPanel(!opened)
 if(s.cleared){halt();status('');$('liveFrame').removeAttribute('src');$('liveFrame').hidden=true}
 if(s.stop)halt()
 if(s.quiet)speechSynthesis.cancel()
 if(s.camera){
  if(s.camera==='open'){commands();approval(false)}
  guide(false);camera(s.camera);return
 }
 if(s.volume!==undefined||s.volumeError){
  $('level').textContent=s.volumeError?'Volume unavailable':(s.muted?'Muted • ':'Volume ')+s.volume+'%'
  if($('approval').hidden&&!composing)status(s.text)
  if(s.volumeError)openPanel()
  return
 }
 if('transcript'in s){
  if(s.token!==undefined){
   if(decoding?.token!==s.token)return
   const valid=rec&&decoding.version===seq;interrupted=decoding.interruptOnly;decoding=null
   if(rec)indicator('Listening')
   if(!valid||!$('approval').hidden){pump();return}
  }
  let raw=s.transcript?.trim()
  if(raw){
   const urgent=/^(?:(?:hey riva|हे रीवा)[, ]+)?(?:stop|रुको|बस|stop listening|mic off|सुनना बंद करो|माइक बंद करो|stop sharing|sharing band karo|शेयरिंग बंद करो)[.!?। ]*$/i.test(raw)
   if(urgent){speechSynthesis.cancel();api.call('run',raw);pump();return}
   if(interrupted){pump();return}
   if(dictating){dictating=false;api.call('run','type '+raw);pump();return}
   if(!composing&&$('wake').checked){
    const wake=/^(?:hey|हे|है)\s+(?:riva|reeva|रीवा|रिवा)(?=$|[,.!?। ])/i.test(raw)
    if(!wake&&Date.now()>wakeUntil){pump();return}
    wakeUntil=Date.now()+18000
   }
  }
  if(raw){
   guide(false)
   if(composing){
    if(/^(cancel|cancel message|stop|रुको|कैंसिल)[.!।]?$/i.test(raw)){cancelDraft();pump();return}
    if(awaitingName){
     const who=raw.replace(/[.?!।]+$/,'').trim()
     if(!who||who.length>90){status('Please type the exact contact name.');pump();return}
     $('contact').value=who;awaitingName=false;status('Speak or type your message. You can edit the name above.')
    }else{
     $('draft').value=raw
     if($('auto').checked)$('run').click()
     else{openPanel();status('Check both fields, then press Review.')}
    }
   }else{
    $('learn').hidden=!s.canFix
    const shown=s.display??raw
    $('draft').value=shown
    spoken=shown?{shown,raw}:null
    if(!shown){openPanel();status('I didn’t understand. Type the command you meant. Use Remember to teach this phrase.')}
    else if($('auto').checked)$('run').click()
    else{openPanel();status('Review the command, then press Run.')}
   }
  }else status(s.text)
  pump();return
 }
 if(s.editing){newDraft(s.contact,s.message,s.web);queue=[]}
 if(s.compose||s.recipient){newDraft(s.recipient);queue=[]}
 if(s.review)openPanel()
 if(s.confirm){openPanel();queue=[];if(s.contact)newDraft(s.contact,s.message,s.web)}
 if(s.guide||s.diagnostic){closeLens();guide(true)}
 if(s.sent)commands()
 if(s.diagnostic&&navigator.mediaDevices?.enumerateDevices){
  navigator.mediaDevices.enumerateDevices().then(devices=>{
   if($('out').textContent!==s.text)return
   const found=k=>devices.some(d=>d.kind===k)?'detected':'unavailable or hidden'
   status(s.text+'\nMicrophone • '+found('audioinput')+'\nCamera • '+found('videoinput'))
  }).catch(()=>{})
 }
 approval(!!s.confirm);status(s.text)
 if(!$('learn').hidden&&s.review&&s.text?.includes('couldn’t match'))status('I didn’t understand. Type the command you meant, then click Remember to save this correction on your PC.')
 if(s.speak)speak(s.speak,s.fallback)
})

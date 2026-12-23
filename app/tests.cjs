const test=require('node:test'),assert=require('node:assert/strict'),parse=require('./parse.cjs')
for(const [s,expect] of [['GitHub kholo',['github']],['आज की न्यूज सुना दो',['news']],['WhatsApp Riya: Kal milte hain?',['draft','Riya','Kal milte hain?']],['Open WhatsApp and message to Sam: hi',['draft','Sam','hi']],['WhatsApp kholo',['whatsapp']],['Open YouTube and play music',['music','music']],['open notepad',['app','notepad']],['delete files',['unknown']],['pay now',['unknown']],['echo test',['unknown']]])test(s,()=>assert.deepEqual(parse(s),expect))
test('compact UI wiring with simulated desktop and DOM',()=>{
 const nodes={},calls=[]
 const node=id=>nodes[id]??={value:'',hidden:true,classList:{toggle(){},add(){},remove(){}},click(){this.onclick()},focus(){}}
 const bridge={call:(...args)=>calls.push(args),listen:cb=>bridge.update=cb}
 const dom={body:node('body'),getElementById:node,querySelectorAll:()=>[]}
 require('node:vm').runInNewContext(require('node:fs').readFileSync(__dirname+'/ui.js','utf8'),{clearTimeout,setTimeout,document:dom,window:{riva:bridge},speechSynthesis:{getVoices(){return []},cancel(){}}})
 node('type').click();assert.deepEqual(calls.at(-1),['resize',true])
 node('auto').checked=true
 bridge.update({text:'ready',transcript:'GitHub kholo'})
 assert.deepEqual(calls.at(-1),['run','GitHub kholo'])
 bridge.update({text:'Send to Riya?',confirm:true})
 assert.equal(node('approval').hidden,false)
 assert.ok(!calls.some(c=>c[0]==='send'))
 node('cancel').click();assert.equal(calls.at(-1)[0],'cancel')
 node('toggle').click();assert.deepEqual(calls.at(-1),['resize',false])
 node('draft').value='private draft';
 node('clear').click();assert.equal(node('draft').value,'');assert.equal(calls.at(-1)[0],'clearSession')
})
for(const [s,expected] of [['screen padho',['screen']],['खबर सुनाओ',['news']],['open downloads',['folder','downloads']],['Search Python tutorials',['search','Python tutorials']],['ask How are you?',['ask','How are you?']],['open paint',['app','paint']],['what time is it?',['time']],['delete downloads',['unknown']],['send my screen',['unknown']],['WhatsApp Anu ko message karo hi',['draft','Anu','hi']]])test(s,()=>assert.deepEqual(parse(s),expected))
for(const [s,a] of [
 ['Open GitHub',['github']],['गिटहब खोलो',['github']],['Explore GitHub projects',['explore']],['Open YouTube.',['youtube']],['यूट्यूब खोलो',['youtube']],['YouTube kholo',['youtube']],['Play jazz on YouTube',['music','jazz']],['गाना बंद करो',['media','pause']],['Stop song.',['media','pause']],['Resume music',['media','play']],['Scroll down',['scroll',1]],['Hello, how are you?',['greet','well']],['हैलो, कैसी हो?',['greet','well']],['what is GitHub?',['unknown']],["Don't open YouTube",['unknown']],['YouTube मत खोलो',['unknown']],['Search GitHub',['search','GitHub']]])test('intent '+s,()=>assert.deepEqual(parse(s),a))
test('two commands from one continuous stream with silence and short noise',()=>{
 const Gate=require('./gate.js'),out=[],gate=new Gate(a=>out.push(a))
 const push=(n,v)=>{for(let i=0;i<n;i++)gate.push(new Float32Array(1024).fill(v))}
 push(1,.1);push(15,0);assert.equal(out.length,0)
 push(8,.08);push(6,0);push(4,.05);push(14,0);push(12,.1);push(14,0)
 assert.equal(out.length,2)
})
test('pause and resume restricted to RIVA YouTube video',async()=>{
 const {media}=require('./control.cjs')
 const video={paused:false,pause(){this.paused=true},async play(){this.paused=false}}
 const page={url:()=> 'https://www.youtube.com/watch?v=test',isClosed:()=>false,evaluate:async(fn,v)=>{global.document={querySelector:()=>video};try{return await fn(v)}finally{delete global.document}}}
 assert.ok(await media(page,'pause'));assert.equal(video.paused,true)
 assert.ok(await media(page,'play'));assert.equal(video.paused,false)
 page.url=()=> 'https://github.com/'
 assert.equal(await media(page,'pause'),false)
})
for(const [s,a] of [
 ['Open GitHub in Chrome',['site','github','chrome']],['Chrome mein GitHub kholo',['site','github','chrome']],['गिटहब क्रोम में खोलो',['site','github','chrome']],['Open GitHub in Microsoft Edge',['site','github','msedge']],['Close Microsoft soft Edge',['closeBrowser','msedge']],['Edge band karo',['closeBrowser','msedge']],['माइक्रोसॉफ्ट एज बंद करो',['closeBrowser','msedge']],['Close Google Chrome',['closeBrowser','chrome']],['Do not close Edge',['unknown']],['What is Chrome?',['unknown']],['Open Chrome',['browser','chrome']],['Open VS Code',['app','code']],['VS code kholo or python code likho folder bana kr',['project','Python-Project','hello']],['Create Python project named demo and write calculator',['project','demo','calculator']],['VS Code kholo aur Python factorial code likho',['project','Python-Project','factorial']],['WhatsApp Riya: close Chrome',['draft','Riya','close Chrome']]])test('route '+s,()=>assert.deepEqual(parse(s),a))
test('block path traversal, reserved names and overwriting projects',()=>{
 const {project}=require('./actions.cjs'),fs=require('fs'),path=require('path')
 const root=fs.mkdtempSync(path.join(require('os').tmpdir(),'riva-'))
 try{
 for(const name of ['../bad','CON','nul','D:/temp'])assert.throws(()=>project(root,name,'test'))
 const a=project(root,'demo','first'),b=project(root,'demo','second')
 assert.notEqual(a.file,b.file);assert.equal(fs.readFileSync(a.file,'utf8'),'first')
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})
const apps=require('./apps.cjs')
for(const [s,want] of [
 ['msg Riya on WhatsApp',['recipient','Riya']],
 ['Msg Riya on WhatsApp: Hi!',['draft','Riya','Hi!']],
 ['message Test Contact on WhatsApp saying Call me',['draft','Test Contact','Call me']],
 ['Rahul ko WhatsApp pe msg karo kal milna',['draft','Rahul','kal milna']],
 ['WhatsApp Web Riya: hi',['webDraft','Riya','hi']],
 ['open WhatsApp in Chrome',['site','whatsapp','chrome']],
 ['open Spotify',['service','spotify']],
 ['open Telegram',['service','telegram']],
 ['open Instagram',['service','instagram']],
 ['do not open WhatsApp',['unknown']]
])test('app command '+s,()=>assert.deepEqual(parse(s),want))
for(const key of Object.keys(apps.catalog))test(key+' installed or absent',async()=>{
 const a=await apps.selectRoute(key,null,async()=>true)
 assert.equal(a.native,true)
 const b=await apps.selectRoute(key,null,async()=>false)
 assert.equal(b.native,false);assert.equal(b.channel,'chrome');assert.ok(b.url.startsWith('https://'))
 const c=await apps.selectRoute(key,'msedge',()=>assert.fail('should not launch native app'))
 assert.equal(c.channel,'msedge')
})
test('no browser retry on native launch error',async()=>assert.rejects(apps.selectRoute('whatsapp',null,async()=>{throw Error('failed')}),/failed/))

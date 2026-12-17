const assert=require('node:assert/strict')
const test=require('node:test'),parse=require('./parse.cjs')
const {matches,choose}=require('./windows.cjs')
const {cameraCommand,savePhoto}=require('./camera.cjs')
const fs=require('node:fs'),path=require('node:path')
const os=require('node:os')
const cases=[
 ['turn down the volume',['volume','down',10]],['volume kaam kro',['volume','down',10]],['volume badhao',['volume','up',10]],
 ['lower the volume by five',['volume','down',5]],['volume 45 percent kar do',['volume','set',45]],['turn the sound up',['volume','up',10]],
 ['set volume to twenty five percent',['volume','set',25]],['आवाज़ कम करो',['volume','down',10]],['वॉल्यूम कम करो',['volume','down',10]],
 ['वॉल्यूम पचास परसेंट करो',['volume','set',50]],['वॉल्यूम ३५ करो',['volume','set',35]],['mute',['volume','mute',0]],['unmute',['volume','unmute',0]],
 ['check volume',['volume','read',0]],['volume 110',['unknown']],['volume -5',['unknown']],['volume 3.5',['unknown']],['do not turn up the volume',['unknown']],
 ['close whatsapp',['window','whatsapp','close']],['WhatsApp band kr do',['window','whatsapp','close']],['व्हाट्सएप बंद करो',['window','whatsapp','close']],
 ['isko band kar do',['window','last','close']],['YouTube app band karo',['window','youtube','close']],['close Notepad',['window','notepad','close']],
 ['Close VS code',['window','code','close']],['Close Calculator',['window','calc','close']],['close this tab',['tab','close']],
 ['focus Spotify',['window','spotify','focus']],['maximize calculator',['window','calc','maximize']],['minimize code',['window','code','minimize']],
 ['restore Notepad',['window','notepad','restore']],['open camera',['camera','open']],['camera kholo',['camera','open']],['कैमरा खोलो',['camera','open']],
 ['click picture',['camera','capture']],['take a photo',['camera','capture']],['फोटो खींचो',['camera','capture']],['close camera',['camera','close']],
 ['camera band karo',['camera','close']],['कैमरा बंद करो',['camera','close']],['stop webcam',['camera','close']],['open camera settings',['settings','camera']],
 ['never open camera',['unknown']],['do not click picture',['unknown']],['open bluetooth settings',['settings','bluetooth']],
 ['open wi-fi settings',['settings','wifi']],['open volume mixer',['settings','volume mixer']],['open yt app',['onlyApp','youtube']],
 ['YT app me chalao',['onlyApp','youtube']],['yt app mein lo-fi chalao',['musicApp','lo-fi']],['Play jazz in the YouTube app',['musicApp','jazz']],
 ['यूट्यूब ऐप में गाना चलाओ',['musicApp','गाना']],['Play jazz on YouTube in Chrome',['musicBrowser','jazz','chrome']],
 ['play jazz in youtube app in edge',['unknown']],['open whatsapp app',['onlyApp','whatsapp']],['Open WhatsApp and message to Rahul',['recipient','Rahul']],
 ['Open WhatsApp and message to Rahul saying hi',['draft','Rahul','hi']],['Open WhatsApp app and message to Rahul: Hi',['draft','Rahul','Hi']],
 ['send a WhatsApp message to Riya saying call me',['draft','Riya','call me']],['send Rahul a WhatsApp message',['recipient','Rahul']],
 ['WhatsApp pe Rahul ko message kar do ki kal milna',['draft','Rahul','kal milna']],['मैसेज करो',['compose']],['message karo',['compose']],
 ['WhatsApp पर राहुल को मैसेज करो',['recipient','राहुल']],['Message Rahul on WhatsApp: Close camera',['draft','Rahul','Close camera']],
 ['WhatsApp Rahul: volume down',['draft','Rahul','volume down']],['WhatsApp Riya: I will call at 12:30',['draft','Riya','I will call at 12:30']],
 ['search how to close WhatsApp',['search','how to close WhatsApp']],['search click picture',['search','click picture']],
 ['ask open camera',['ask','open camera']],['close all',['unknown']],['Open VS Code and write Python code',['project','Python-Project','hello']],
 ['Create Python code in VS Code',['project','Python-Project','hello']],['Create Python project named Lab',['project','lab','hello']],
 ['list open apps',['windows']],['check my pc',['diagnostics']],['next song',['media','next']],['previous song',['media','previous']],
 ['Open Figma',['installed','Figma']],['close Figma',['namedWindow','figma','close']],['Open calc.exe && whoami',['unknown']]
]
for(const [input,want] of cases)test(input,()=>assert.deepEqual(parse(input),want))
for(const input of ['Make a website for my restaurant','Build a portfolio website in VS Code','मेरे लिए एक वेबसाइट बनाओ'])test(input,()=>assert.deepEqual(parse(input),['website',input]))
test('App matching excludes ordinary browser tabs',()=>{
 const w={handle:1,pid:45,process:'msedge',title:'Music - YouTube - Microsoft Edge'}
 assert.ok(!matches(w,'youtube'));assert.ok(matches(w,'msedge'));assert.ok(!matches(w,'chrome'))
 w.title='Music - YouTube';assert.ok(matches(w,'youtube'));assert.ok(!matches(w,'msedge'))
 w.title='WhatsApp';w.process='whatsapp.root';assert.ok(matches(w,'whatsapp'))
 w.title='Calculator';w.process='applicationframehost';assert.ok(matches(w,'calc'))
 w.title='Editor';assert.ok(!matches(w,'calc'))
})
test('Multiple windows require a choice and private browser needs consent',async()=>{
 const items=[{title:'First'},{title:'Second'}]
 const dialog=response=>({showMessageBox:async()=>({response})})
 assert.equal(await choose('whatsapp',items,dialog(0),{},'close'),undefined)
 assert.equal(await choose('whatsapp',items,dialog(2),{},'close'),items[1])
 assert.equal(await choose('msedge',items.slice(0,1),dialog(0),{},'close'),undefined)
 await assert.rejects(choose('notepad',[],dialog(1),{},'close'))
})
test('English display is independent from the original voice command',()=>{
 const show=require('./display.cjs')
 assert.equal(show('वॉल्यूम कम करो'),'Lower volume by 10%')
 assert.equal(show('कैमरा खोलो'),'Open camera')
 assert.equal(show('गाना बंद करो'),'Pause playback')
 assert.equal(show('यूट्यूब खोलो'),'Open YouTube')
 assert.equal(show('नमस्ते'),'Hello')
})
test('Generated websites use new folders, escape input and never embed an untrusted script',async t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'riva-site-'))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 const {build,preset}=require('./website.cjs')
 const brief='Make a dark cafe website named Oasis with a menu'
 const model=async()=>JSON.stringify({...preset(brief),title:'<script>bad()</script>'})
 const a=await build(root,brief,model,null,()=>{})
 const b=await build(root,brief,async()=>{throw Error('offline')},null,()=>{})
 assert.notEqual(a.file,b.file)
 assert.ok(fs.readFileSync(a.file,'utf8').includes('&lt;script&gt;'))
 assert.ok(!fs.readFileSync(a.file,'utf8').includes('<script>bad'))
 assert.ok(fs.readFileSync(b.file,'utf8').includes('Make time for lunch.'))
 assert.deepEqual(fs.readdirSync(b.dir).sort(),['README.md','app.js','index.html','styles.css'])
 assert.equal(b.kind,'offline starter')
})
test('Photos reject invalid input and never overwrite previous files',async t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'riva-images-'))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 const bytes=Buffer.alloc(128);bytes[0]=255;bytes[1]=216
 const image={createFromBuffer:()=>({getSize:()=>({width:640,height:480}),isEmpty:()=>false,toJPEG:()=>bytes})}
 await assert.rejects(savePhoto(root,Buffer.alloc(8),image))
 const a=await savePhoto(root,bytes,image),b=await savePhoto(root,bytes,image)
 assert.notEqual(a,b);assert.ok(fs.readFileSync(a).equals(bytes))
 assert.equal(path.dirname(a),path.join(root,'RIVA'))
 assert.equal(cameraCommand('What is a photo?'),null)
})
test('Custom sites use generated files only after structural checks',async t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'riva-custom-'))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 const {build}=require('./website.cjs')
 const data={title:'Counter',html:'<main><h1>Simple counter</h1><button id="increment">Increase the number</button><output>0</output></main>',css:'main{margin:auto}',js:'let count=0'}
 const a=await build(root,'make a custom website for a counter',async()=>JSON.stringify(data),null,()=>{})
 assert.equal(a.kind,'AI source')
 assert.equal(fs.readFileSync(path.join(a.dir,'app.js'),'utf8'),'let count=0')
 const b=await build(root,'make a custom website',async()=>JSON.stringify({...data,html:'<script>bad()</script>'+data.html}),null,()=>{})
 assert.match(b.kind,/offline starter/)
 assert.ok(!fs.readFileSync(b.file,'utf8').includes('bad()'))
})
test('Cancellation never writes a delayed local response',async t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'riva-cancel-'))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 await assert.rejects(require('./website.cjs').build(root,'make a website',async()=>'{}',null,()=>{throw Error('Stopped')}),/Stopped/)
 assert.deepEqual(fs.readdirSync(root),[])
})

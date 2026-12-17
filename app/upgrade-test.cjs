const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const parse=require('./parse.cjs'),studio=require('./studio.cjs'),personal=require('./personal.cjs'),ai=require('./brain.cjs')
function temp(t){const d=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'v7-'));t.after(()=>fs.rmSync(d,{recursive:true,force:true}));return d}
for(const [q,c] of [
 ['hey riva, hmm',['greet','hello']],['हे रीवा',['greet','hello']],['Chrome ka tab kholo',['tab','new tab']],['नया टैब खोलो',['tab','new tab']],['पिछला टैब खोलो',['tab','previous tab']],['Close the app',['key','close app']],['ये ऐप बंद करो',['key','close app']],['undo',['key','undo']],['रीडू करो',['key','redo']],['कॉपी करो',['key','copy']],['paste',['key','paste']],['Click Save button',['key','click','Save']],['Start dictation',['dictate']],['Start coding mode',['coding']],['Stop listening',['micOff']],['screen share karo',['share']],['शेयरिंग बंद करो',['unshare']],['इस कोड में क्या एरर है',['debug']],['इसे ठीक करो',['repair']],['pause',['media','pause']],['resume',['media','play']],['Next',['media','next']],['volume up',['volume','up',10]],['volume down',['volume','down',10]],['Open Chrome and then open GitHub',['sequence',['Open Chrome','open GitHub']]],['Remember my name is Alex',['remember','name','Alex']],['Forget my profile',['clearProfile']],['मेरे लैपटॉप का सेटिंग खोल दो',['app','settings']],['do not click Buy',['unknown']],['इसमें यूट्यूब खोलो',['youtube']],['Click a photo',['camera','capture']],['Type hello',['key','type','hello']],['take a screenshot',['shot']]
])test(q,()=>assert.deepEqual(parse(q),c))
test('Cold start defaults and cloud key never written to disk',t=>{
 const root=temp(t),opts=require('./options.cjs')
 assert.equal(opts.init(root),false);assert.equal(opts.active(),false);assert.equal(opts.local(),false)
 opts.set('ollama',root);assert.equal(opts.local(),true)
 opts.set('sk-or-'+'x'.repeat(20),root)
 assert.equal(opts.active(),true);assert.equal(opts.config().model,'openrouter/free')
 assert.equal(fs.readFileSync(path.join(root,'setup-v7.txt'),'utf8'),'commands')
 opts.set('',root);assert.equal(opts.active(),false)
})
test('Cloud refusal prevents network',async()=>{
 let calls=0
 await assert.rejects(require('./provider.cjs')('untrusted', {showMessageBox:async()=>({response:0})},null,()=>{},{name:'OpenRouter',key:'fake',model:'openrouter/free',url:'https://openrouter.ai/api/v1/chat/completions'},()=>calls++),/cancelled/)
 assert.equal(calls,0)
})
test('Profile is per directory and clearable',t=>{
 const a=personal.memory(temp(t)),b=personal.memory(temp(t))
 a.save('education','Example');a.routine('study',['Open Chrome'])
 assert.deepEqual(b.read(),{});assert.deepEqual(a.routine('study'),['Open Chrome'])
 a.clear();assert.deepEqual(a.read(),{})
})
test('AI plans are validated before execution',()=>{
 assert.equal(ai.decode('{"kind":"plan","steps":["Open VS Code","Open Chrome"]}').steps.length,2)
 for(const cmd of ['delete files','click Send','close Chrome','Message Test on WhatsApp saying hello'])assert.throws(()=>ai.decode(JSON.stringify({kind:'plan',steps:[cmd]})))
})
test('AI can ask for missing details and retry invalid JSON',async()=>{
 let i=0
 const v=await ai.plan('build something',[],async()=>++i===1?'bad':'{"kind":"ask","text":"What kind of shop?"}',()=>{})
 assert.equal(i,2);assert.equal(v.kind,'ask')
})
test('Routine rejects sending and accepts safe app launches',()=>{
 const {validate}=require('./routines.cjs');assert.throws(()=>validate(['Open Chrome','delete files']))
 assert.deepEqual(validate(['Open Chrome']),['Open Chrome'])
})
test('Window capture and end remove the preview source',async()=>{
 let timer,events=[]
 const fake={desktopCapturer:{getSources:async()=>[{id:'window:1',name:'Code',thumbnail:{isEmpty:()=>false,resize:()=>({toDataURL:()=>'frame'})}}]},dialog:{showMessageBox:async()=>({response:1})}}
 const box={require:k=>k==='electron'?fake:require(k),module:{},setInterval:f=>{timer=f;return 1},clearInterval:()=>{},__dirname}
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'share.cjs'),'utf8'),box)
 const sh=box.module.exports,send=(t,v)=>events.push(v)
 await sh.start({},send,()=>{});assert.equal(sh.active(),true);assert.equal(events.at(-1).preview,'frame')
 sh.end(send);await timer();assert.equal(sh.active(),false);assert.equal(events.at(-1).sharing,false)
})
test('Code patch verifies exact match, changed file and backup',t=>{
 const {propose,apply}=require('./repair.cjs'),file=path.join(temp(t),'a.js'),old='// test\nconst a == 1'
 const patch=propose(old,JSON.stringify({before:'a == 1',after:'a = 1'}))
 assert.equal(patch.line,2);fs.writeFileSync(file,'changed');assert.throws(()=>apply(file,old,patch))
 fs.writeFileSync(file,old);const b=apply(file,old,patch);assert.equal(fs.readFileSync(b,'utf8'),old)
 assert.equal(fs.readFileSync(file,'utf8'),patch.content);assert.throws(()=>propose('a a','{"before":"a","after":"b"}'))
})
test('Song defaults preserve titles',()=>{assert.equal(personal.song('Ilahi'),'Ilahi');for(const q of ['song','कोई अच्छा गाना','music'])assert.match(personal.song(q),/official song/)})
test('28 second speech gate accepts a 20 second phrase',()=>{
 const Gate=require('./gate.js'),out=[],g=new Gate(a=>out.push(a))
 for(let i=0;i<315;i++)g.push(new Float32Array(1024).fill(.1))
 assert.equal(out.length,0);for(let i=0;i<15;i++)g.push(new Float32Array(1024));assert.equal(out.length,1)
})
test('Mock Chrome uses last regular profile without guest or debugging flags',async t=>{
 const d=temp(t),base=path.join(d,'Google','Chrome'),user=path.join(base,'User Data')
 fs.mkdirSync(path.join(user,'Profile 2'),{recursive:true});fs.mkdirSync(path.join(base,'Application'))
 fs.writeFileSync(path.join(user,'Local State'),JSON.stringify({profile:{last_used:'Profile 2'}}))
 fs.writeFileSync(path.join(base,'Application','chrome.exe'),'')
 let args
 const box={module:{},require:k=>k==='node:child_process'?{spawn:(exe,a)=>{args=a;const x=new (require('node:events').EventEmitter)();x.unref=()=>{};queueMicrotask(()=>x.emit('spawn'));return x}}:require(k)}
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'personal.cjs'),'utf8'),box)
 await box.module.exports.launch('https://github.com/',{LOCALAPPDATA:d})
 assert.deepEqual([...args],['--profile-directory=Profile 2','https://github.com/'])
})
for(const [brief,expect] of [
 ['Make a 3D website for my cafe named Orbit, menu: Tea ₹50, Coffee ₹80; contact 12345678','Tea ₹50'],
 ['मेरा shop है उसका 3D website बना दो','Products'],
 ['Build a 3D portfolio, my name is Alex, education BTech','BTech'],
 ['Make a 3D hardware store website','Plywood'],
 ['Create a 3D gym website','Strength'],
 ['Create a 3D clinic website','Appointments'],
 ['Make a 3D travel website','Destinations'],
 ['Create a 3D shop website named <script>','&lt;script&gt;']
])test('Generated • '+brief,async t=>{
 assert.equal(parse(brief)[0],'website')
 const out=await studio.create(temp(t),brief,{name:'PrivateValue'},()=>{})
 const html=fs.readFileSync(out.file,'utf8')
 assert.ok(html.includes(expect));assert.ok(!html.includes('{{'));assert.ok(!html.includes('PrivateValue'))
 const script=fs.readFileSync(path.join(out.dir,'app.js'),'utf8');new vm.Script(script)
})
test('Welcome wizard has working bindings for all three choices',async()=>{
 const nodes={},calls=[]
 const node=id=>nodes[id]??={value:'',hidden:true,classList:{toggle(){},add(){},remove(){}},showModal(){this.open=true},close(){this.open=false;this.onclose?.()},click(){return this.onclick?.()},focus(){}}
 const api={call:async(...args)=>{calls.push(args);return 'OK'},listen:fn=>api.emit=fn}
 const doc={body:node('body'),getElementById:node,querySelectorAll:()=>[]}
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'ui.js'),'utf8'),{window:{riva:api},document:doc,speechSynthesis:{cancel(){},getVoices:()=>[]},clearTimeout,setTimeout})
 api.emit({wizard:true});assert.ok(node('setup').open)
 await node('basic').click();assert.deepEqual(calls.at(-1),['provider',''])
 node('ai').click();await node('local').click();assert.deepEqual(calls.at(-1),['provider','ollama'])
 node('ai').click();node('token').value='fake';await node('cloud').click()
 assert.equal(calls.at(-1)[1].key,'fake');assert.equal(calls.at(-1)[1].kind,'router');assert.equal(node('token').value,'')
})
test('Cloud consent uses only the free router and rejects redirects',async()=>{
 const value=await require('./provider.cjs')('prompt',{showMessageBox:async()=>({response:1})},null,()=>{},{name:'OpenRouter',key:'example',model:'openrouter/free',url:'https://openrouter.ai/api/v1/chat/completions'},async(url,opts)=>{
  assert.equal(url,'https://openrouter.ai/api/v1/chat/completions');assert.equal(JSON.parse(opts.body).model,'openrouter/free')
  assert.equal(opts.redirect,'error');return {ok:true,json:async()=>({choices:[{message:{content:'OK'}}]})}
 })
 assert.equal(value,'OK')
})
for(const response of [0,undefined,-1,null])test('Ollama declines or dismisses '+String(response)+' before network or installer',async()=>{
 let calls=0
 const hit=()=>{calls++;throw Error('Forbidden')}
 const ok=await require('./ollama.cjs').setup({ask:async opts=>{assert.equal(opts.defaultId,0);assert.equal(opts.cancelId,0);return {response}},request:hit,installer:hit,find:hit,say:hit,signal:new AbortController().signal})
 assert.equal(ok,false);assert.equal(calls,0)
})
test('Approved Ollama setup reuses local model without download',async()=>{
 const calls=[]
 assert.ok(await require('./ollama.cjs').setup({ask:async()=>({response:1}),signal:new AbortController().signal,say:()=>{},request:async url=>{calls.push(url);return Response.json({models:[{name:'model:3b'}]})}}))
 assert.deepEqual(calls,['http://127.0.0.1:11434/api/tags'])
})
test('Ollama setup checks permission, installer, model pull, then verifies',async()=>{
 const calls=[];let installed=false,pulled=false
 const ok=await require('./ollama.cjs').setup({signal:new AbortController().signal,ask:async()=>{calls.push('approve');return {response:1}},say:()=>{},find:()=>false,installer:async()=>{calls.push('install');installed=true},request:async(url,opt)=>{
  calls.push(url.split('/').pop())
  if(!installed)throw Error('Offline')
  if(url.endsWith('/pull')){assert.equal(JSON.parse(opt.body).model,'qwen2.5:3b');pulled=true;return new Response('{"status":"success"}\n')}
  return Response.json({models:pulled?[{name:'qwen2.5:3b'}]:[]})
 }})
 assert.ok(ok);assert.deepEqual(calls,['approve','tags','install','tags','pull','tags'])
})
for(const kind of ['gemini','custom'])test(kind+' sends only to chosen host after approval',async()=>{
 const opts=require('./options.cjs'),url='https://test.invalid/v1/chat/completions'
 const conf=opts.settings({kind,key:'example123',model:'model-xyz',url})
 const expected=kind==='gemini'?'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions':url
 const ask=async (win,o)=>{assert.ok(o.detail.includes(expected));return {response:1}}
 const fetcher=async(u,o)=>{assert.equal(u,expected);assert.equal(o.redirect,'error');assert.equal(JSON.parse(o.body).model,'model-xyz');return Response.json({choices:[{message:{content:'yes'}}]})}
 assert.equal(await require('./provider.cjs')('Test',{showMessageBox:ask},null,()=>{},conf,fetcher),'yes')
})
test('Custom endpoint rejects insecure or credential-bearing addresses',()=>{
 for(const url of ['http://example.org/chat/completions','https://example.org/chat/completions?key=x','https://a:b@example.org/chat/completions'])assert.throws(()=>require('./options.cjs').settings({kind:'custom',key:'example123',model:'abc',url}))
})

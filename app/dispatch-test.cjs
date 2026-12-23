// In-process Electron test doubles. No user apps, camera hardware or online services.
const assert=require('node:assert/strict'),test=require('node:test')
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const actions=require('./actions.cjs')
const apps=require('./apps.cjs')
function setup(t){
 const state={events:[],allow:false,installed:true,calls:[],opened:[],browsers:[],edits:[]}
 const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'riva-test-'))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 let handler
 const fake={
  app:{getPath:()=>root,on(){},whenReady:()=>({then(){}})},
  dialog:{showMessageBox:async()=>({response:state.allow?1:0})},
  ipcMain:{handle:(name,fn)=>handler=fn}
 }
 const window={getBounds:()=>({x:1,y:1}),setBounds:b=>{state.bounds=b},isDestroyed:()=>false,isVisible:()=>true,isMinimized:()=>false,webContents:{send:(name,s)=>state.events.push(s)}}
 const desktop={...require('./windows.cjs'),
  find:async key=>state.missing?[]:[{title:'YouTube',handle:420,pid:4,process:'chrome'}],
  call:async request=>{
   state.calls.push(request)
   if(request.action==='player')return {stage:'selected'}
   if(request.action==='volume')return {percent:33,muted:request.mode==='mute'}
   if(request.action==='windows')return []
   throw Error('Unexpected request')
  },control:async(key,mode)=>{state.calls.push({action:'control',key,mode});return 'Window closed.'}
 }
 const modules={
  electron:fake,'./windows.cjs':desktop,'./desktop.cjs':async()=>{throw Error('offline')},
  './actions.cjs':{...actions,launchEditor:async target=>state.edits.push(target)},
  './apps.cjs':{...apps,probe:async()=>['YouTube'],selectRoute:(k,c)=>apps.selectRoute(k,c,async key=>{state.opened.push(key);return state.installed})},
  'playwright-core':{chromium:{launchPersistentContext:async(_,opts)=>{state.browsers.push(opts.channel);throw Error('Test stops before network')}}}
 }
 const source=fs.readFileSync(path.join(__dirname,'main.cjs'),'utf8')
 vm.runInNewContext(source+'\nwin=window; window.seed=()=>{conversation=[{content: "private"}];lastDiagnostic="private screen";heardForFix="private voice";nativeTask=new AbortController();window.task=nativeTask.signal};window.snapshot=()=>({messages:conversation.length,diagnostic:lastDiagnostic,heard:heardForFix})',{require:k=>modules[k]||require(k),window,URL,process:{platform:'test'},setTimeout,clearTimeout,AbortController,__dirname,screen:null})
 const call=(cmd,arg)=>handler({sender:window.webContents},cmd,arg)
 return {state,window,call,run:q=>call('run',q),last:()=>state.events.at(-1)}
}
test('Explicit YouTube app never redirects to a browser',async t=>{
 const {state,run,last}=setup(t)
 state.installed=false
 await run('YT app me chalao');assert.match(last().text,/not found/)
 await run('Play soft music in the YouTube app');assert.match(last().text,/not found/)
 assert.deepEqual(state.browsers,[])
 state.installed=true
 await run('Play soft music in the YouTube app')
 assert.equal(state.calls.at(-1).mode,'search')
 assert.equal(state.calls.at(-1).query,'soft music')
 assert.equal(state.calls.at(-1).handle,420)
 await run('Stop song');assert.equal(state.calls.at(-1).mode,'pause')
 await run('Resume music');assert.equal(state.calls.at(-1).mode,'play')
 await run('next song');assert.equal(state.calls.at(-1).mode,'next')
 state.missing=true;await run('Play lofi on YouTube app');assert.match(last().text,/standalone/)
 assert.deepEqual(state.browsers,[])
})
test('An earlier Edge request does not change the default fallback',async t=>{
 const {state,run}=setup(t)
 state.installed=false
 await run('Open GitHub in Edge');await run('play jazz on YouTube')
 await run('play jazz on YouTube in Edge')
 await run('Open WhatsApp')
 assert.deepEqual(state.browsers,['msedge','chrome','msedge','chrome'])
})
test('The volume queue preserves order and reports the value returned by Windows',async t=>{
 const {state,run,last}=setup(t)
 await Promise.all(['volume kaam kro','volume 40 percent','mute','unmute'].map(run))
 assert.deepEqual(state.calls.map(p=>[p.mode,p.amount]),[['down',10],['set',40],['mute',0],['unmute',0]])
 assert.equal(last().text,'System volume 33%')
})
test('Close targets the previous app, including after an unrelated volume request',async t=>{
 const {state,run}=setup(t)
 await run('Open WhatsApp');await run('Volume down');await run('isko band karo')
 assert.deepEqual(state.calls.at(-1),{action:'control',key:'whatsapp',mode:'close'})
 await run('close Calculator');assert.equal(state.calls.at(-1).key,'calc')
 await run('minimize notepad');assert.equal(state.calls.at(-1).mode,'minimize')
 assert.deepEqual(state.opened,['whatsapp'])
})
test('Permission and visibility guard camera capture',async t=>{
 const {state,run,last}=setup(t)
 await run('Click picture');assert.match(last().text,/first/)
 await run('Open camera');assert.match(last().text,/cancelled/)
 state.allow=true;await run('Open camera');assert.equal(last().camera,'open')
 await run('Click picture');assert.match(last().text,/first/)
 await run('Close camera');assert.equal(last().camera,'close')
})
test('VS Code receives a new folder and a real file for Python and web projects',async t=>{
 const {state,run}=setup(t)
 await run('Open VS Code and write Python code')
 await run('Make a website for my restaurant in VS Code')
 assert.equal(state.edits.length,2)
 assert.ok(fs.readFileSync(state.edits[0].file,'utf8').includes('Hello'))
 assert.ok(fs.readFileSync(state.edits[1].file,'utf8').includes('Make time for lunch.'))
 assert.notEqual(state.edits[0].dir,state.edits[1].dir)
})
test('Check my PC only reads system state',async t=>{
 const {state,run,last}=setup(t)
 await run('Check my PC')
 assert.ok(last().diagnostic);assert.deepEqual(state.calls.map(r=>r.action),['volume','windows'])
 assert.equal(state.calls[0].mode,'read')
 assert.deepEqual(state.opened,[])
})
test('Saved corrections are opt-in, scoped and clearable',async t=>{
 const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'riva-learn-'))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 const {fixes}=require('./fixes.cjs')
 const store=fixes(root)
 await store.save('softer please','Volume down')
 assert.equal(fixes(root).match('Softer please.'),'Volume down')
 assert.equal(store.match('softer please now'),'softer please now')
 await assert.rejects(store.save('hello there friend','click picture'))
 await assert.rejects(store.save('hello there friend','WhatsApp Riya: hi'))
 await assert.rejects(store.save('hello there friend','close chrome'))
 await store.clear();assert.equal(fixes(root).match('softer please'),'softer please')
})
test('Missing Playwright only blocks managed browser actions', async () => {
 const source=fs.readFileSync(path.join(__dirname,'main.cjs'),'utf8')
 let loads=0
 const fake={app:{on(){},getPath:()=>__dirname,whenReady:()=>({then(){}})},ipcMain:{handle(){}}}
 const context={require:key=>{
  if(key==='electron')return fake
  if(key==='./desktop.cjs')return {}
  if(key==='playwright-core'){loads++;throw Error('Cannot find module playwright-core')}
  return require(key)
 },process:{platform:'test'},__dirname,URL,setTimeout,clearTimeout,AbortController}
 vm.runInNewContext(source,context)
 assert.equal(loads,0)
 await assert.rejects(context.browser('about:blank',0),/Browser automation unavailable/)
 assert.equal(loads,1)
})

test('Clear resets main-process private state and aborts work',async t=>{
 const {window,call,last}=setup(t);window.seed();
 await call('clearSession');
 assert.equal(window.snapshot().messages,0);
 assert.equal(window.snapshot().diagnostic,'');
 assert.equal(window.snapshot().heard,null);
 assert.equal(window.task.aborted,true);
 assert.equal(last().cleared,true);
});

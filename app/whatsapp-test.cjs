// Test only. No external network, personal profile or real messages.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const services=require('./apps.cjs')
;(async()=>{
 const b=await chromium.launch(process.env.RIVA_TEST_BROWSER?{executablePath:process.env.RIVA_TEST_BROWSER}:{channel:'msedge'})
 try{
 let handler,installed=true,calls=[],log=[],requested=[]
 const ctx=await b.newContext()
 await ctx.route('**/*',r=>r.fulfill({contentType:'text/html',body:`<div id="side"><div contenteditable="true">Search</div></div><div id="pane-side"><span title="Riya">Riya</span></div><div id="main"><header><span title="Riya">Riya</span></header><footer><div contenteditable="true" style="height:40px"></div><button onclick="window.sent++"><span data-icon="send">Send</span></button></footer></div><script>window.sent=0</script>`}))
 const fake={app:{getPath:()=>'.',on(){},whenReady:()=>({then(){}})},ipcMain:{handle:(name,fn)=>handler=fn}}
 const window={getBounds:()=>({}),isDestroyed:()=>false,webContents:{send:(name,s)=>log.push(s)}}
 const apps={...services,selectRoute:(key,c)=>services.selectRoute(key,c,async()=>installed),whatsapp:async(mode,q,body,signal,handle)=>{
  calls.push([mode,q,body,handle])
  if(mode==='prepare')return {stage:'review',handle:7}
  assert.equal(handle,7);return {stage:'clicked'}
 }}
 const driver={launchPersistentContext:async(dir,opt)=>{requested.push(opt.channel);return ctx}}
 const source=fs.readFileSync(path.join(__dirname,'main.cjs'),'utf8')
 vm.runInNewContext(source+'\nwin=window',{require:k=>k==='electron'?fake:k==='./desktop.cjs'?{}:k==='./apps.cjs'?apps:k==='playwright-core'?{chromium:driver}:require(k),window,URL,process:{platform:'test'},setTimeout,AbortController})
 const call=(cmd,s)=>handler({sender:window.webContents},cmd,s)
 await call('run','Msg Riya on WhatsApp');assert.equal(log.at(-1).recipient,'Riya')
 await call('run','WhatsApp Riya: hi');assert.equal(log.at(-1).confirm,true)
 await call('cancel');await call('send');assert.equal(calls.length,1)
 await call('run','Msg Riya on WhatsApp: hi');assert.equal(calls.length,2)
 await call('send');await call('send');assert.deepEqual(calls[2],['send','Riya','hi',7]);assert.equal(calls.length,3);assert.deepEqual(requested,[])
 installed=false
 await call('run','Msg Riya on WhatsApp: Hello!')
 assert.deepEqual(requested,['chrome']);assert.ok(log.at(-1).confirm,log.at(-1).text)
 const page=ctx.pages()[0]
 assert.equal(await page.evaluate(()=>sent),0)
 await page.locator('header span').evaluate(e=>e.title='Wrong person')
 await call('send');assert.equal(await page.evaluate(()=>sent),0)
 await page.locator('header span').evaluate(e=>e.title='Riya')
 await call('run','WhatsApp Riya: Hello!')
 await call('send');assert.equal(await page.evaluate(()=>sent),1)
 await call('send');assert.equal(await page.evaluate(()=>sent),1)
 console.log('PASS: native mock, recipient prompt, approval, cancel, Chrome fallback, switched-chat refusal, single web click.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

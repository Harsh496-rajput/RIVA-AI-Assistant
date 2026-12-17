const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const real=require('./actions.cjs')
;(async()=>{
 const b=await chromium.launch(process.env.RIVA_TEST_BROWSER?{executablePath:process.env.RIVA_TEST_BROWSER}:{channel:'msedge'})
 const root=fs.mkdtempSync(path.join(require('os').tmpdir(),'riva-test-'))
 try{
 let handler,consent=false,personal=0,editor,denyChrome=false
 const log=[],urls=[],requests=[],instances={}
 const fake={app:{getPath:()=>root,on(){},whenReady:()=>({then(){}})},dialog:{showMessageBox:async()=>({response:consent?1:0})},ipcMain:{handle:(name,fn)=>handler=fn}}
 const window={getBounds:()=>({}),isDestroyed:()=>false,webContents:{send:(name,s)=>log.push(s)}}
 const driver={launchPersistentContext:async(dir,options)=>{
  const channel=options.channel
  requests.push(channel)
  if(denyChrome&&channel==='chrome')throw Error('Missing browser')
  const context=instances[channel]=await b.newContext()
  await context.route('**/*',r=>{urls.push([channel,r.request().url()]);return r.fulfill({contentType:'text/html',body:'<main style="height:4000px">Offline site</main>'})})
  return context
 }}
 const windows={...require('./windows.cjs'),control:async(k,m,w,d)=>{
  assert.equal(k,'msedge');assert.equal(m,'close')
  if((await d.showMessageBox()).response===1)personal++
  return 'requested'
 }}
 const actions={...real,launchEditor:async t=>{editor=t}}
 const source=fs.readFileSync(path.join(__dirname,'main.cjs'),'utf8')
 vm.runInNewContext(source+'\nwin=window',{require:k=>k==='./personal.cjs'?{...require(k),launch:async url=>{if(denyChrome)throw Error('Chrome could not start');requests.push('chrome');urls.push(['chrome',url])}}:k==='electron'?fake:k==='./windows.cjs'?windows:k==='./desktop.cjs'?{}:k==='./actions.cjs'?actions:k==='./apps.cjs'?{...require('./apps.cjs'),selectRoute:(k,c)=>require('./apps.cjs').selectRoute(k,c,async()=>false)}:k==='playwright-core'?{chromium:driver}:require(k),window,URL,process,setTimeout,AbortController,__dirname})
 const run=q=>handler({sender:window.webContents},'run',q)
 await run('Open GitHub in Edge')
 await run('Open GitHub in Chrome')
 assert.deepEqual(requests,['msedge','chrome'])
 assert.deepEqual(urls,[['msedge','https://github.com/'],['chrome','https://github.com/']])
 const edge=instances.msedge.pages()[0]
 assert.equal(await edge.evaluate(()=>scrollY),0)
 assert.equal(await edge.locator('#riva-pointer-layer').count(),1)
 await run('close Microsoft soft edge')
 assert.ok(edge.isClosed())
 await run('close Microsoft Edge');assert.equal(personal,0)
 consent=true;await run('close Microsoft Edge');assert.equal(personal,1)
 denyChrome=true
 await run('Open GitHub in Chrome');assert.match(log.at(-1).text,/could not start/);assert.deepEqual(requests,['msedge','chrome'])

 await run('Vs code kholo or python code likho folder bana kr')
 assert.ok(fs.existsSync(editor.file))
 const first=editor.file
 assert.equal(fs.readFileSync(first,'utf8'),real.templates.hello)
 await run('Open VS Code create a folder and write Python code')
 assert.notEqual(first,editor.file)
 assert.equal(fs.readFileSync(first,'utf8'),real.templates.hello)
 console.log('PASS: isolated browser routes, pointer, no scroll, targeted close, personal confirmation, no fallback, project creation and collision.')
 }finally{await b.close();fs.rmSync(root,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

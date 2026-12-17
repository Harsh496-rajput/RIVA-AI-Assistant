// Use only Chromium's generated camera stream. No real microphone or camera.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const b=await chromium.launch({...(process.env.RIVA_TEST_BROWSER?{executablePath:process.env.RIVA_TEST_BROWSER}:{channel:'msedge'}),args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']})
 try{
 const p=await b.newPage({viewport:{width:392,height:456}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  window.calls=[]
  window.riva={
   call:async(c,a)=>{
    if(c==='savePhoto'){window.picture=Array.from(a);calls.push([c]);return 'Saved'}
    calls.push([c,a]);return true
   },
   listen:f=>window.emit=f
  }
 })
 await p.goto(pathToFileURL(path.join(__dirname,'index.html')).href)
 const wait=async f=>{
  for(let i=0;i<90;i++){if(await p.evaluate(f))return;await p.waitForTimeout(100)}
  assert.fail('Panel timeout • '+await p.locator('#out').textContent())
 }
 const open=async()=>{
  await p.evaluate(()=>emit({camera:'open'}))
  await wait(()=>document.querySelector('video').readyState>=2)
  await p.evaluate(()=>window.stream=document.querySelector('video').srcObject)
  assert.equal(await p.evaluate(()=>stream.getAudioTracks().length),0)
 }
 await open()
 await p.click('#snap')
 await wait(()=>window.picture?.length>500)
 assert.deepEqual(await p.evaluate(()=>picture.slice(0,2)),[255,216])
 assert.deepEqual(await p.evaluate(()=>picture.slice(-2)),[255,217])
 await p.evaluate(()=>emit({camera:'close'}))
 assert.ok(!await p.evaluate(()=>stream.active))
 await p.evaluate(()=>emit({camera:'capture'}))
 assert.equal(await p.evaluate(()=>calls.filter(e=>e[0]==='savePhoto').length),1)
 await open();await p.click('#toggle')
 assert.ok(!await p.evaluate(()=>stream.active))
 await p.setViewportSize({width:296,height:74})
 assert.ok(await p.evaluate(()=>document.querySelector('header').scrollWidth<=document.querySelector('header').clientWidth))
 await p.setViewportSize({width:392,height:456})
 await p.evaluate(()=>emit({recipient:'Riya',text:'Speak your message.',review:true}))
 await p.evaluate(()=>emit({transcript:'Kal milte hain?',text:'hello'}))
 assert.deepEqual(await p.evaluate(()=>calls.at(-1)),['compose',{contact:'Riya',message:'Kal milte hain?',web:false}])
 await p.evaluate(()=>emit({text:'Send to Riya?',confirm:true,contact:'Riya',message:'Kal milte hain?'}))
 assert.ok(await p.isVisible('#send'))
 await p.fill('#contact','Ria')
 assert.ok(!await p.isVisible('#send'))
 await p.click('#run')
 assert.equal(await p.evaluate(()=>calls.at(-1)[1].contact),'Ria')
 await p.evaluate(()=>emit({text:'Send to Ria?',confirm:true,contact:'Ria',message:'Kal milte hain?'}))
 await p.fill('#draft','Different message')
 assert.ok(!await p.isVisible('#send'))
 await p.click('#back')
 await p.click('#compose')
 await p.evaluate(()=>emit({transcript:'Rahul.'}))
 assert.equal(await p.inputValue('#contact'),'Rahul')
 await p.evaluate(()=>emit({transcript:'close chrome'}))
 assert.equal(await p.evaluate(()=>calls.at(-1)[0]),'compose')
 assert.ok(!await p.evaluate(()=>calls.some(c=>c[0]==='send')))
 await p.click('#back')
 await p.evaluate(()=>emit({transcript:'आवाज कम करो',display:'Lower volume by 10%'}))
 assert.equal(await p.inputValue('#draft'),'Lower volume by 10%')
 assert.deepEqual(await p.evaluate(()=>calls.at(-1)),['run','आवाज कम करो'])
 await p.fill('#draft','Open YouTube');await p.click('#run')
 assert.deepEqual(await p.evaluate(()=>calls.at(-1)),['run','Open YouTube'])
 await p.evaluate(()=>emit({transcript:'softly now',display:'softly now',canFix:true}))
 await p.fill('#draft','Volume down');await p.click('#learn')
 assert.deepEqual(await p.evaluate(()=>calls.at(-1)),['learn','Volume down'])
 assert.deepEqual(errors,[])
 console.log('PASS camera stream, capture, close, collapse, message corrections, English display, voice learning.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

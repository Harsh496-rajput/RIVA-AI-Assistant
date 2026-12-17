// Integration check against a local fixture, with no external network.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const {arrow,media}=require('./control.cjs')
;(async()=>{
 const browser=await chromium.launch(process.env.RIVA_TEST_BROWSER?{executablePath:process.env.RIVA_TEST_BROWSER}:{channel:'msedge'})
 try{
 const page=await browser.newPage()
 await page.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<main style="height:3000px">Local fixture</main><video></video>'}))
 await page.goto('https://github.com/')
 await arrow(page,'GitHub opened')
 assert.equal(await page.locator('#riva-pointer-layer').count(),1)
 assert.equal(await page.evaluate(()=>scrollY),0)
 assert.equal(page.url(),'https://github.com/')
 await page.goto('https://www.youtube.com/watch?v=demo')
 await page.evaluate(()=>{const v=document.querySelector('video');let paused=false;Object.defineProperty(v,'paused',{get:()=>paused});v.play=async()=>{paused=false};v.pause=()=>paused=true})
 assert.ok(await media(page,'pause'));assert.ok(await media(page,'play'))
 console.log('Pointer, unchanged page location, pause and resume fixture passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

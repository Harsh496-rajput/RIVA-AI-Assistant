// Browser-only pointer. No click or focus change on a plain navigation.
async function arrow(p,label,x=48,y=46){
 await p.evaluate(({label,x,y})=>{
  document.getElementById('riva-pointer-layer')?.remove()
  const host=document.createElement('div')
  host.id='riva-pointer-layer'
  host.style.cssText='position:fixed;z-index:2147483647;pointer-events:none;left:50%;top:58%;transition:left .5s,top .5s,opacity .3s'
  const root=host.attachShadow({mode:'closed'})
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('width','34');svg.setAttribute('height','40')
  const path=document.createElementNS(svg.namespaceURI,'path')
  path.setAttribute('d','M2 2 L30 20 L18 22 L25 35 L18 38 L11 24 L3 33 Z')
  path.setAttribute('fill','#6dffe1');path.setAttribute('stroke','#092132');path.setAttribute('stroke-width','2')
  svg.append(path)
  const tag=document.createElement('span');tag.textContent='RIVA   ·   '+label
  tag.style.cssText='position:absolute;left:23px;top:30px;white-space:nowrap;color:#aaffec;background:#122432;border:1px solid #59cbb5;border-radius:14px;padding:6px 12px;font:600 13px Segoe UI,sans-serif;box-shadow:0 3px 10px #0004'
  root.append(svg,tag);document.documentElement.append(host)
  host.getBoundingClientRect()
  host.style.left=Math.max(4,Math.min(innerWidth-210,x))+'px';host.style.top=Math.max(4,Math.min(innerHeight-75,y))+'px'
  setTimeout(()=>host.style.opacity='0',2100);setTimeout(()=>host.remove(),2500)
 },{label,x,y}).catch(()=>{})
}
async function media(p,mode){
 if(!p||p.isClosed()||!['www.youtube.com','music.youtube.com','youtube.com'].includes(new URL(p.url()).hostname))return false
 return p.evaluate(async mode=>{
 const v=document.querySelector('video.html5-main-video')||document.querySelector('video')
 if(!v)return false
 if(mode==='pause')v.pause()
 else await v.play().catch(()=>{})
 return v.paused===(mode==='pause')
 },mode).catch(()=>false)
}
module.exports={arrow,media}

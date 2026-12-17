const fs=require('node:fs'),path=require('node:path')
const {writeProject}=require('./actions.cjs')
const safe=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
function details(q,p={}){
 const pick=re=>q.match(re)?.[1]?.trim().slice(0,110)
 return {
  name:pick(/(?:my name is|naam hai|नाम है|named|नाम|\bname[: ])\s*([^,।;\n]+?)(?=\s+(?:education|और|and |aur |studying|पढ़ाई)|[,।;\n]|$)/i)||p.name||'Your name',
  education:pick(/(?:education|पढ़ाई|studying|college)\s*(?:is |hai |है |: *)?([^,।;\n]+)/i)||p.education||'Add your education',
  role:pick(/(?:role|काम)[: ]+([^,।;\n]+)/i)||'Developer',
  projects:(pick(/(?:projects|प्रोजेक्ट्स)[: ]+([^;।\n]+)/i)||'Project one,Project two,Project three').split(/,| and | और /).map(v=>v.trim()).filter(Boolean).slice(0,8)
 }
}
async function create(base,q,p,check,extra,win){
 const business=require('./business.cjs')
 const portfolio=business.isPortfolio(q)
 const spec=portfolio?null:await business.buildSpec(q,extra,win,check)
 const info=portfolio?details(q,p):{name:spec.name,role:spec.headline,education:spec.contact||'Add a phone number or email',projects:spec.items}
 const cart=!!spec?.cart
 const email=spec?.contact?.includes('@')
 const contact=spec?.contact?'<a href="'+(email?'mailto:':'tel:')+safe(spec.contact)+'">'+safe(spec.contact)+'</a>':safe(info.education)
 const read=f=>fs.readFileSync(path.join(__dirname,'studio',f),'utf8')
 const cards=info.projects.map((t,i)=>'<article><small>'+String(i+1).padStart(2,'0')+'</small><h3>'+safe(t)+'</h3>'+(cart?'<button class="add">+ Add to list</button>':'')+'</article>').join('')
 const parts={...info,projects:cards,kind:safe(spec?.kind||'Portfolio'),work:safe(spec?.section||'Work'),study:portfolio?'Education':'Contact',intro:portfolio?'INTRODUCTION':'WELCOME',cta:portfolio?'Explore projects':'Explore '+safe(spec.section),section:portfolio?'SELECTED WORK':safe(spec.section.toUpperCase()),contact,sample:spec?.sample?'<p>Sample content · Replace before publishing</p>':'',cart:cart?'<aside hidden><h2>Enquiry list</h2><ul></ul><button id="reset">Clear list</button><p>Contact the shop to confirm availability. No order has been placed.</p></aside>':''}
 const html=read('index.html').replace(/{{(\w+)}}/g,(_,k)=>['name','role'].includes(k)?safe(parts[k]):parts[k])
 const files={'index.html':html,'app.js':read('app.js'),'styles.css':read('styles.css'),'README.md':'# Website\nOpen index.html. Edit sample content before publishing. Any enquiry list stays on this page. No backend, payments or checkout. Artwork runs offline with a CSS fallback.\n'}
 const accent=Object.entries({green:'#6fedc5',blue:'#86bcff',pink:'#ffb7d9',red:'#ff8272',gold:'#ffcf70',हरा:'#6fedc5'}).find(([k])=>q.toLowerCase().includes(k))?.[1]||spec?.accent
 if(accent)files['styles.css']=files['styles.css'].replaceAll('#ffa968',accent)
 check()
 const target=writeProject(base,(spec?.kind||'Portfolio')+'-3D',files,'index.html')
 return {...target,engine:'css'}
}
async function engine(target,check){
 const url='https://cdn.jsdelivr.net/npm/three@0.160.0/'
 try{
  const [source,license]=await Promise.all(['build/three.min.js','LICENSE'].map(async f=>{
   const r=await fetch(url+f,{signal:AbortSignal.timeout(12000),redirect:'error'})
   if(!r.ok)throw Error('Download failed')
   return r.text()
  }))
  if(source.length<500000||source.length>1000000||!source.includes('THREE')||!license.includes('MIT'))return false
  check()
  const dir=target.dir
  fs.writeFileSync(path.join(dir,'THREE-LICENSE.txt'),license,{flag:'wx'})
  fs.writeFileSync(path.join(dir,'three.min.js'),source,{flag:'wx'})
  const html=fs.readFileSync(target.file,'utf8')
  fs.writeFileSync(target.file,html.replace('<script src="app.js">','<script src="three.min.js"></script><script src="app.js">'))
  return true
 }catch{check();return false}
}
module.exports={create,engine,details}

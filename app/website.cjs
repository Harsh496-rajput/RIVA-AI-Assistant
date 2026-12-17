// Structured briefs only. Model and voice text are escaped. No generated script is run.
const {writeProject}=require('./actions.cjs')
const path=require('node:path'),fs=require('node:fs')
const colors={blue:'#2964e5',green:'#229368',red:'#cc3d2d',orange:'#e36a2f',gold:'#b58b31',pink:'#c24c85',purple:'#7944ba',teal:'#138589'}
const presets=[
 [/cafe|coffee|restaurant|bakery|pizza|food|कैफे|रेस्टोरेंट|खाना/i,'Café Noon','Table & kitchen','Make time for lunch.','Pick a favourite from the menu, then get in touch to book a table.','Menu','Book a table','orange',
  [['Roasted tomato soup','Basil, black pepper and a piece of toasted sourdough.'],['Garden flatbread','Charred peppers, fresh herbs and melting cheese.'],['Cold coffee','Espresso over ice with milk and a hint of vanilla.']]],
 [/portfolio|developer|personal|पोर्टफोलियो/i,'Your name','Portfolio','Selected work','Add your introduction here.','Projects','Contact','blue',
  [['Project one','Add a project description.'],['Project two','Add a project description.'],['Project three','Add a project description.']]],
 [/fitness|gym|yoga|जिम/i,'Motion Club','Fitness studio','Find your rhythm.','Choose a class and contact the studio to reserve a place.','Classes','Plan a visit','green',
  [['Strength','Build a routine with free weights and guided practice.'],['Mobility','Explore gentle movement and range of motion.'],['Conditioning','Short rounds with time to recover between exercises.']]],
 [/tutor|school|course|college|education|student|स्टूडेंट|कॉलेज/i,'Study Room','Learning studio','Learn by making.','Find a starting point for your next programming project.','Courses','Ask about a course','teal',
  [['Python basics','Build a small calculator and practice working with data.'],['Web design','Turn a sketch into a responsive page.'],['Algorithms','Compare approaches with hands-on exercises.']]],
 [/shop|store|commerce|clothing|fashion|दुकान/i,'Everyday','The collection','Small details. Daily use.','Browse the collection and contact us for current availability.','Collection','Check availability','gold',
  [['New arrivals','Explore this season’s latest pieces.'],['Everyday essentials','A selection for daily use.'],['Gifts','Find a thoughtful choice for someone else.']]],
 [/travel|trip|tour|यात्रा/i,'Hillside','Travel journal','Take the long way.','Three stops for a slow weekend in the mountains of Uttarakhand.','Destinations','Plan a trip','green',
  [['Rishikesh','Walk along the Ganga and cross the river at sunset.'],['Mussoorie','Set aside a morning for the trails above town.'],['Landour','Find a quiet café among the pines.']]],
 [/.*/,'North Studio','Independent studio','From idea to first release.','Explore the studio’s services and tell us about the project you have in mind.','Services','Start a project','teal',
  [['Discovery','We map your goals, audience and first deliverable.'],['Design','We turn your brief into a working prototype.'],['Development','We build for small screens and large displays, then test before launch.']]]
]
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
function preset(brief){
 const [,brand,tag,title,intro,section,cta,color,cards]=presets.find(([re])=>re.test(brief))
 const named=brief.match(/(?:named|called|name it|naam ka|नाम से)\s+(.+?)(?=\s+(?:with|in|and|for|aur|और|में)\s|[,.!?।]|$)/i)?.[1]
 const subject=brief.match(/(?:website|landing page|webpage) for (?:my |a |an )?(.+?)(?=\s+(?:with|in|named|called|using)\s|[,.!?।]|$)/i)?.[1]
 const chosen=Object.keys(colors).find(key=>brief.toLowerCase().split(/\W+/).includes(key))||color
 return {brand:(named||(subject&&brand==='North Studio'&&subject!=='me'?subject:brand)).slice(0,48),tag,title,intro,section,cta,cards,color:chosen}
}
function valid(spec){
 return spec&&['brand','tag','title','intro','section','cta'].every(k=>typeof spec[k]==='string'&&spec[k].trim()&&spec[k].length<260)&&Array.isArray(spec.cards)&&spec.cards.length===3&&spec.cards.every(c=>Array.isArray(c)&&c.length===2&&c.every(v=>typeof v==='string'&&v.length>0&&v.length<300))
}
// Only write a fixed set of source files. Leave all previews and execution to the developer.
function generatedFiles(text,brief){
 const o=JSON.parse(text.slice(text.indexOf('{'),text.lastIndexOf('}')+1))
 if(!['html','css','js'].every(k=>typeof o[k]==='string'&&o[k].length<80000)||o.html.length<80||!o.css.trim())throw Error('Incomplete site.')
 if(/<(?:script|iframe|object|embed|link|style|meta|base|html|head|body)\b|\son\w+\s*=|javascript\s*:|data\s*:/i.test(o.html))throw Error('Unsupported markup.')
 if(/@import|url\s*\(|https?:|fetch\s*\(|XMLHttpRequest|\beval\s*\(|WebSocket|document\.cookie|window\.open|location\s*=/i.test(o.css+' '+o.js))throw Error('Use self contained code.')
 const html='<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'+
  '<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'">\n'+
  '<title>'+escape(String(o.title||'Website').slice(0,80))+'</title><link rel="stylesheet" href="styles.css"></head>\n<body>\n'+
  o.html+'\n<script src="app.js"></script></body></html>\n'
 return {'index.html':html,'styles.css':o.css,'app.js':o.js,'README.md':'# Custom site\n\nAI generated this source. Review all three files before opening or publishing. External services and backends are not connected.\n'}
}
async function build(base,brief,extra,win,check){
 let spec=preset(brief),kind='offline starter'
 const custom=/\bcustom\b|\binteractive\b|कस्टम|to.do list|calculator|stopwatch|timer|quiz/i.test(brief)
 if(extra&&custom){
  let files
  try{
   const code=await extra('ask','Build a custom static site. Output a single JSON object with string keys title, html, css, js. The html value must be a body fragment only. Use local standalone CSS and JS with responsive layout and working interactions. No scripts in the html, no inline handlers, network calls, external URLs, frameworks, images, imports or tracking. Do not claim to provide a real backend. Brief follows. '+brief,win,check)
   files=generatedFiles(code,brief)
  }catch{/* Keep the offline starter available. */}
  check()
  if(files)return {...writeProject(base,'Site-Custom',files,'index.html'),kind:'AI source'}
  kind='offline starter, custom generation unavailable'
 }
 if(extra&&!custom){
  try{
   const result=await extra('ask','Return one JSON object only. Write English website copy for the following brief. Use this exact schema. Include three pairs of card titles and descriptions. No HTML. '+JSON.stringify(spec)+'\nBrief: '+brief,win,check)
   const json=JSON.parse(result.slice(result.indexOf('{'),result.lastIndexOf('}')+1))
   if(valid(json)){spec=json;kind='AI copy'}
  }catch{/* Local chat is optional. Use the offline starter. */}
 }
 check()
 const email=brief.match(/[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}/i)?.[0]||'hello@example.com'
 const theme=/dark|black|डार्क/i.test(brief)?'dark':'light'
 const color=Object.hasOwn(colors,spec.color)?colors[spec.color]:colors.teal
 const cards=spec.cards.map(([h,d],i)=>'<article><small>0'+(i+1)+'</small><h3>'+escape(h)+'</h3><p>'+escape(d)+'</p></article>').join('\n')
 const read=file=>fs.readFileSync(path.join(__dirname,'site',file),'utf8')
 const html=read('index.html').replace(/\{\{(\w+)\}\}/g,(_,k)=>k==='cards'?cards:escape(({...spec,email,theme})[k]))
 const files={'index.html':html,'styles.css':read('styles.css').replaceAll('{{color}}',color),'app.js':read('app.js'),
  'README.md':'# Website\n\nOpen index.html locally. Edit the sample copy and contact email before publishing. The contact link opens an email draft. No accounts, backend or payments are set up.\n'}
 const name='Site-'+(spec.brand.replace(/[^a-z0-9]+/gi,'-').slice(0,30)||'Project')
 return {...writeProject(base,name,files,'index.html'),kind}
}
module.exports={build,preset,valid,generatedFiles}

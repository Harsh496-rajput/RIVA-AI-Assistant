const fs=require('node:fs')
const path=require('node:path')
const {spawn}=require('node:child_process')
const names={chrome:'Google Chrome',msedge:'Microsoft Edge'}
function route(raw){
 const s=raw.normalize('NFKC').toLowerCase().replace(/^(?:(?:hey )?(?:riva|reeva|रीवा)[, ]+|please |can you |could you )+/,'').replace(/[,.!?।]/g,' ').replace(/\s+/g,' ').trim()
 if(/^(ask |search |google search |सर्च |पूछो |सवाल )/.test(s)||/whats\s*app|व्हाट्स|वाट्स/.test(s))return null
 if(/\b(?:never|dont|don't|not|nahi|mat|delete|remove|erase|uninstall|pay|send)\b|मत |नहीं|डिलीट/.test(s))return ['unknown']
 const t=s.replace(/google chrome|गूगल क्रोम|क्रोम|\bchrome\b/g,'chrome').replace(/(?:(?:microsoft(?: soft)?|micro soft|my crow soft|ms|माइक्रो ?सॉफ्ट|माइक्रोसॉफ़्ट) )?(?:\bedge\b|एज)/g,'edge').replace(/git[ -]?hub|गिट ?हब|गिठब/g,'github').replace(/you ?tube|यू ?ट्यूब/g,'youtube')
 const browser=/\bchrome\b/.test(t)?'chrome':/\bedge\b/.test(t)?'msedge':null
 if(browser){
  if(/\bchrome\b/.test(t)&&/\bedge\b/.test(t))return ['unknown']
  if(/^(?:(?:close|quit|बंद करो|क्लोज|क्लोज़) (?:the )?(?:chrome|edge)(?: browser)?|(?:chrome|edge)(?: browser)?(?: ko| को)? (?:band kar do|band karo|band kro|close karo|close|बंद करो|बंद कर दो|क्लोज करो))$/.test(t))return ['closeBrowser',browser]
  if(/\b(?:close|band|quit)\b|बंद|क्लोज/.test(t))return ['unknown']
  const rest=t.replace(/\b(?:in|on|using|browser|the|open|launch|start|go to|chrome|edge|me|mein|mai|pe|par|kholo|khol do|karo|please|and|aur|se|ko)\b|में|पर|से|को |खोलो|खोल दो|ओपन|करो|और/g,' ').replace(/\s+/g,' ').trim()
  if(!rest&&/^(?:chrome|edge)$/.test(t))return ['browser',browser]
  if(!rest)return ['browser',browser]
  if(['github','youtube'].includes(rest))return ['site',rest,browser]
  if(/github/.test(t)&&/explore|browse|एक्सप्लोर/.test(t))return ['site','explore',browser]
  return ['unknown']
 }
 const editor=/\bv\s*s\s*code\b|visual studio code|वी ?एस ?कोड|वीएसकोड/.test(s)
 const python=/\bpython\b|पाइथन|पायथन|पाइथॉन|पाइथान/.test(s)
 if(python&&(editor||/create|make|build|generate|write|bana|likh|बना|लिख/.test(s))&&/folder|project|create|make|build|generate|write|likh|लिख|बना|फोल्डर|प्रोजेक्ट/.test(s)){
 const name=s.match(/(?:folder|project|फोल्डर) (?:called|named|naam ka|नाम का) ([a-z0-9_-]{1,40})(?: |$)/)?.[1]||'Python-Project'
 const type=/factorial|फैक्टोरियल/.test(s)?'factorial':/fibonacci|फिबोनाची/.test(s)?'fibonacci':/calculator|कैलकुलेटर/.test(s)?'calculator':/prime number|प्राइम/.test(s)?'prime':/even odd|even or odd/.test(s)?'even':/sum of two|add two|दो नंबर/.test(s)?'sum':/code (?:for|to|that) |program (?:for|to|that) |that | to (?:sort|find|build|calculate)|sorting|binary search|वेबसाइट|tic tac toe|snake game|weather|scraper|todo|to do|palindrome|chatbot|flask|django|api\b|machine learning/.test(s)?'custom':'hello'
 return ['project',name,type]
 }
 if(editor&&/close|बंद|band karo/.test(s))return ['unknown']
 if(editor)return ['app','code']
 if(/^(?:close|quit) /.test(s))return ['unknown']
 return null
}
const templates={
 hello:'def greet(name):\n    return f"Hello, {name}!"\n\n\nif __name__ == "__main__":\n    print(greet("World"))\n',
 factorial:'from math import factorial\n\nn = int(input("Non-negative number: "))\nprint(factorial(n) if n >= 0 else "Enter a non-negative integer")\n',
 fibonacci:'a, b = 0, 1\nfor _ in range(int(input("How many terms? "))):\n    print(a)\n    a, b = b, a + b\n',
 prime:'from math import isqrt\n\nn = int(input("Integer: "))\nprint("Prime" if n > 1 and all(n % i for i in range(2, isqrt(n)+1)) else "Not prime")\n',
 even:'n = int(input("Integer: "))\nprint("Odd" if n % 2 else "Even")\n',
 sum:'a = float(input("First: "))\nb = float(input("Second: "))\nprint(a+b)\n',
 calculator:'a = float(input("First: "))\nop = input("Operation (+ - * /): ").strip()\nb = float(input("Second: "))\nops = {"+": lambda: a+b, "-": lambda: a-b, "*": lambda: a*b, "/": lambda: a/b}\ntry:\n    print(ops[op]())\nexcept (ZeroDivisionError, KeyError):\n    print("Check the operation and divisor.")\n'
}
function writeProject(base,name,files,entry){
 if(!/^[a-z0-9][a-z0-9_-]{0,39}$/i.test(name)||/^(con|prn|nul|aux|com\d|lpt\d)$/i.test(name))throw Error('Choose a valid project name.')
 const root=path.join(base,'RIVA Projects')
 fs.mkdirSync(root,{recursive:true})
 if(fs.lstatSync(root).isSymbolicLink())throw Error('Choose a local project directory.')
 for(let i=1;i<=999;i++){
  const dir=path.join(root,name+(i>1?'-'+i:''))
  try{fs.mkdirSync(dir)}catch(e){if(e.code==='EEXIST')continue;throw e}
  for(const [leaf,data] of Object.entries(files)){
   if(!['main.py','index.html','styles.css','app.js','README.md'].includes(leaf))throw Error('Invalid project file.')
   const output=path.join(dir,leaf)
   fs.writeFileSync(output,data,{flag:'wx'})
   if(fs.readFileSync(output,'utf8')!==data)throw Error('File verification failed')
  }
  return {dir,file:path.join(dir,entry)}
 }
 throw Error('Choose a different project name.')
}
function project(base,name,code){return writeProject(base,name,{'main.py':code},'main.py')}
function editorPath(env=process.env){
 const dirs=[env.LOCALAPPDATA&&path.join(env.LOCALAPPDATA,'Programs'),env.ProgramFiles,env['ProgramFiles(x86)']].filter(Boolean)
 const paths=dirs.map(d=>path.join(d,'Microsoft VS Code','Code.exe'))
 for(const dir of (env.PATH||'').split(';'))if(/Microsoft VS Code\\bin$/i.test(dir))paths.push(path.resolve(dir,'..','Code.exe'))
 return paths.find(p=>fs.existsSync(p))
}
function launchEditor(target,exe=editorPath()){
 if(!exe)throw Error('VS Code not found. '+(target?'Your file is saved at '+target.file:'Install VS Code or check its installation path.'))
 return new Promise((resolve,reject)=>{
 const proc=spawn(exe,target?['--new-window',target.dir,target.file]:[],{detached:true,stdio:'ignore',shell:false})
 proc.once('error',reject);proc.once('spawn',()=>{proc.unref();resolve()})
 })
}
module.exports={names,route,templates,project,launchEditor,writeProject,editorPath}

const parse=require('./parse.cjs')
function validate(steps){
 if(!Array.isArray(steps)||!steps.length||steps.length>5)throw Error('Choose one to five actions.')
 for(const s of steps){
  const [action,q]=parse(s)
  if(!['app','browser','github','youtube','folder','volume','settings','time','site','music','musicBrowser','tab'].includes(action)||q==='close')throw Error('Use simple app, website, music or volume commands only.')
 }
 return steps
}
module.exports={validate}

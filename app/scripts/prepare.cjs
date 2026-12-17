const path=require('node:path'),fs=require('node:fs'),{spawnSync}=require('node:child_process')
if(process.platform!=='win32'||process.arch!=='x64')throw Error('Use Windows x64 with x64 Node.js.')
const dir=path.resolve(__dirname,'..','native'),exe=path.join(dir,'RivaBridge.exe')
if(!fs.existsSync(exe)||fs.statSync(exe).mtimeMs<fs.statSync(path.join(dir,'Bridge.cs')).mtimeMs){
 const result=spawnSync(process.env.ComSpec||'cmd.exe',['/d','/c','build.cmd'],{cwd:dir,stdio:'inherit'})
 if(result.status!==0||!fs.existsSync(exe))throw Error('Install .NET Framework 4.8 Developer Pack and run native\\build.cmd again.')
}
require('./models.cjs')

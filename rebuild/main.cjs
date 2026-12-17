const {app,BrowserWindow,ipcMain,shell}=require('electron');
const {execFile}=require('node:child_process');
const path=require('node:path');const {route}=require('./router.cjs');
app.whenReady().then(()=>{
const win=new BrowserWindow({width:650,height:650,webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});
win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
win.webContents.on('will-navigate',e=>e.preventDefault());
win.loadFile('index.html');
ipcMain.handle('command',async(event,input)=>{
if(event.sender!==win.webContents||typeof input!=='string'||input.length>500)return 'Invalid input';
const action=route(input);
if(action==='github'||action==='youtube'){await shell.openExternal(action==='github'?'https://github.com':'https://www.youtube.com');return 'Opened website';}
if(process.platform!=='win32')return 'Windows required';
const exe={chrome:'chrome.exe',calculator:'calc.exe',notepad:'notepad.exe'}[action];
if(!exe)return 'Unsupported command';
return new Promise(resolve=>execFile('explorer.exe',[exe],err=>resolve(err?'Launch failed':'Launch requested')));
});
});
app.on('window-all-closed',()=>app.quit());

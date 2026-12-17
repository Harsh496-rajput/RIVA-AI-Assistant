const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('riva',{call:(cmd,arg)=>ipcRenderer.invoke('do',cmd,arg),listen:fn=>ipcRenderer.on('status',(_,s)=>fn(s))})

// This script only runs in the local panel. Camera video never enters speech recognition.
let cameraStream=null,cameraEpoch=0,takingPhoto=false
function releaseCamera(){
 cameraEpoch++
 const stream=cameraStream
 cameraStream=null
 if(stream)stream.getTracks().forEach(t=>t.stop())
 $('preview').srcObject=null
 $('lens').hidden=true
 document.body.classList.remove('camera')
 api.call('cameraOff')
}
async function camera(mode){
 if(mode==='close'){releaseCamera();status('Camera closed.');return}
 if(mode==='capture'){
  const video=$('preview')
  if(!cameraStream||!opened||!video.videoWidth||video.readyState<2){status('Open the camera and wait for the live preview first.');return}
  if(takingPhoto)return
  takingPhoto=true
  const epoch=cameraEpoch
  try{
   const c=document.createElement('canvas')
   c.width=video.videoWidth;c.height=video.videoHeight
   c.getContext('2d').drawImage(video,0,0)
   const blob=await new Promise(res=>c.toBlob(res,'image/jpeg',.94))
   if(!blob)throw Error('Frame not ready.')
   const data=new Uint8Array(await blob.arrayBuffer())
   if(epoch!==cameraEpoch||!opened||!cameraStream)return
   const saved=await api.call('savePhoto',data)
   if(epoch===cameraEpoch)status(saved)
  }catch{status('Picture could not be saved. Check Pictures access.')}
  finally{takingPhoto=false}
  return
 }
 if(cameraStream){openPanel();status('Camera is already on.');return}
 const epoch=++cameraEpoch
 await openPanel()
 if(epoch!==cameraEpoch||!opened)return
 status('Opening camera…')
 try{
  const stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280,max:1920},height:{ideal:720,max:1080}},audio:false})
  if(epoch!==cameraEpoch||!opened){stream.getTracks().forEach(t=>t.stop());return}
  cameraStream=stream
  stream.getVideoTracks()[0].onended=()=>{if(cameraStream===stream){releaseCamera();status('Camera disconnected.')}}
  $('lens').hidden=false
  document.body.classList.add('camera')
  $('preview').srcObject=stream
  await $('preview').play()
  if(epoch===cameraEpoch)status('Camera on. Say “Click picture” or “Close camera”.')
 }catch(err){
  if(epoch!==cameraEpoch)return
  releaseCamera()
  status('Camera unavailable. Check Windows camera privacy settings or close other camera apps. '+err.name)
 }
}
$('snap').onclick=()=>camera('capture')
$('endCamera').onclick=()=>camera('close')
window.addEventListener('pagehide',releaseCamera)

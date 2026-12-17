const stage=document.querySelector('#stage'),button=document.querySelector('#motion')
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
function update(){document.body.classList.toggle('paused',paused);button.textContent=paused?'Resume motion':'Pause motion'}
button.onclick=()=>{paused=!paused;update()}
update()
if(window.THREE)try{
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,1,.1,40),renderer=new THREE.WebGLRenderer({alpha:true,antialias:true})
 camera.position.z=7
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 const accent=getComputedStyle(document.documentElement).getPropertyValue('--sun').trim()
 const group=new THREE.Group();scene.add(group)
 const shape=new THREE.TorusKnotGeometry(1.23,.365,192,28,2,3)
 group.add(new THREE.Mesh(shape,new THREE.MeshStandardMaterial({color:accent,roughness:.27,metalness:.68})))
 group.add(new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(2.32,1)),new THREE.LineBasicMaterial({color:0xb5dafa,transparent:true,opacity:.16})))
 scene.add(new THREE.HemisphereLight(0xffebcc,0x304482,1.7))
 for(const [x,y,z,color] of [[4,4,3,0xffe3b0],[-5,-1,1,0x9fcfff],[0,1,-3,0xff7e45]]){
  const light=new THREE.PointLight(color,75);light.position.set(x,y,z);scene.add(light)
 }
 function size(){renderer.setSize(stage.clientWidth,stage.clientWidth,false);renderer.render(scene,camera)}
 size();stage.replaceChildren(renderer.domElement);addEventListener('resize',size)
 let target=0,prev=0
 stage.onpointermove=e=>target=(e.clientX-stage.getBoundingClientRect().left)/stage.clientWidth-.5
 function draw(t){const dt=Math.min(50,t-prev);prev=t
 if(!paused&&!document.hidden){group.rotation.y+=dt*.00033;group.rotation.x+=(target-group.rotation.x)*.05;renderer.render(scene,camera)}
 requestAnimationFrame(draw)}
 requestAnimationFrame(draw)
}catch{ /* Keep the CSS cube on devices without WebGL. */ }
const list=document.querySelector('aside')
if(list){
 const items=list.querySelector('ul')
 document.querySelectorAll('.add').forEach(b=>b.onclick=()=>{
  const row=document.createElement('li'),remove=document.createElement('button')
  row.textContent=b.parentElement.querySelector('h3').textContent+' '
  remove.textContent='Remove';remove.onclick=()=>{row.remove();list.hidden=!items.childElementCount}
  row.append(remove);items.append(row);list.hidden=false;b.textContent='Added · Add another'
 })
 list.querySelector('#reset').onclick=()=>{items.replaceChildren();list.hidden=true;document.querySelectorAll('.add').forEach(b=>b.textContent='+ Add to list')}
}

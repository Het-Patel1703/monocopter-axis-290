import * as T from './vendor/three.module.js';
const scene=new T.Scene(), camera=new T.PerspectiveCamera(34,1,1,3000);
const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
document.body.append(renderer.domElement);
scene.add(new T.HemisphereLight(0xffffff,0xb1bdcd,1.9));
for(const [x,y,z,k] of [[3,6,4,2.1],[-4,3,-2,2.5]]){
 const light=new T.DirectionalLight(0xfff6ec,k);
 light.position.set(x,y,z);scene.add(light);
}
const dark=0x202d39, alloy=0x8594a0, orange=0xf05c1d, teal=0x165e61, black=0x101820;
function group(parent=scene){
 const g=new T.Group();parent.add(g);return g;
}
function shape(parent,geometry,color,x,y,z){
 const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,metalness:color===alloy?.68:.24,roughness:.38,side:T.DoubleSide}));
 m.position.set(x,y,z);parent.add(m);return m;
}
function box(g,c,x,y,z,w,h,d){return shape(g,new T.BoxGeometry(w,h,d),c,x,y,z)}
function cylinder(g,c,x,y,z,r,h,n=48){return shape(g,new T.CylinderGeometry(r,r,h,n),c,x,y,z)}
function rod(g,c,a,b,r){
 const start=new T.Vector3(...a), end=new T.Vector3(...b);
 const middle=start.clone().lerp(end,.5);
 const m=cylinder(g,c,...middle.toArray(),r,start.distanceTo(end),16);
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());
 return m;
}
function hoop(g,c,r,y,t){
 shape(g,new T.TorusGeometry(r,t,12,144),c,0,y,0).rotation.x=Math.PI/2;
}
const frame=group(), drive=group(), tray=group(), lid=group(), rack=group(), vanes=[];
const data=await (await fetch('./revB.json')).json();
const geometryMap=new Map();
for(const [name,vertices] of Object.entries(data.models)){
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.computeVertexNormals();
 geometryMap.set(name,geometry);
}
const offsets=[];
function mount(parent,angle=0){
 const carrier=group(parent);
 carrier.rotation.x=-Math.PI/2;
 const local=group(carrier);
 local.rotation.z=angle*Math.PI/180;
 return local;
}
for(const [name,angle,x,z] of data.parts){
 const parent=({'Motor plate':drive,'Electronics tray':tray,'Vented lid':lid,'Vertical battery rack':rack})[name]||frame;
 const color=({'Ring joiner':orange,'Servo seat':orange,'Pivot cheek':orange,'Upper bridge':alloy,'Motor plate':alloy,'Vented lid':alloy,'Lower support':teal})[name]||dark;
 const part=shape(mount(parent,angle),geometryMap.get(name),color,x,0,z);
 offsets.push({part,z,delta:z>=149?0:z>=95?20:z>=80?20:z<=15?-24:0});
}
for(let a=0;a<360;a+=90){
 const local=mount(frame,a);
 const pivot=group(local);
 pivot.position.set(73,0,39);
 const blade=shape(pivot,geometryMap.get('Ribbed vane'),teal,0,0,0);
 blade.position.set(0,3.5,-3);
 blade.rotation.x=Math.PI/2;
 const horn=cylinder(local,orange,133,0,39,8,4);
 horn.rotation.z=Math.PI/2;
 const shaft=rod(local,alloy,[14,0,39],[132,0,39],1.5);
 const servo=box(local,0x28598b,151,0,40.5,30,12.5,23);
 const mark=box(pivot,black,62.1,0,4,1,2,6);
 vanes.push(pivot);
 for(const part of [pivot,shaft,servo,horn]) offsets.push({part,z:part.position.z,delta:-10});
}
cylinder(drive,dark,0,132,0,18,32);
cylinder(drive,orange,0,118,0,18.5,3);
cylinder(drive,alloy,0,111,0,4,12);
cylinder(drive,black,0,106,0,10,7);
for(const side of [1,-1]){
 const blade=new T.Shape();
 blade.moveTo(7,-5);blade.bezierCurveTo(40,-10,88,-18,123,-5);
 blade.quadraticCurveTo(130,2,119,6);blade.bezierCurveTo(80,13,40,6,7,5);blade.closePath();
 const m=shape(drive,new T.ExtrudeGeometry(blade,{depth:2,bevelEnabled:false}),black,0,105,0);
 m.rotation.order='YXZ';m.rotation.y=side===1?0:Math.PI;m.rotation.x=Math.PI/2-.14;
}
box(tray,teal,-17,164,0,32,3,46);
box(tray,alloy,-17,169,0,17,7,22);
box(tray,black,18,165,0,26,12,52);
box(rack,alloy,0,244.5,0,41,107,31);
for(const y of [212,268])box(rack,black,0,y,0,51,11,41);
const shadow=document.createElement('canvas');shadow.width=shadow.height=256;
const ctx=shadow.getContext('2d'), gradient=ctx.createRadialGradient(128,128,0,128,128,128);
gradient.addColorStop(0,'#1c324653');gradient.addColorStop(1,'#1c324600');ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);
const ground=new T.Mesh(new T.PlaneGeometry(430,430),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false}));
ground.rotation.x=-Math.PI/2;scene.add(ground);
let az=.7,el=.32,zoom=1,drag,open=false,split=false;
const buttons=document.querySelectorAll('button');
function render(){
 const lift=split?100:open?56:0;
 lid.position.y=lift; rack.position.y=lift+(split?45:0);
 tray.position.y=split?48:0;drive.position.y=split?24:0;
 for(const {part,z,delta} of offsets)part.position.z=z+(split?delta:0);
 buttons[0].setAttribute('aria-pressed',open);buttons[1].setAttribute('aria-pressed',split);
 const target=151+lift*.52;
 const distance=(815+lift*2)*zoom*Math.max(1,.89/camera.aspect);
 camera.position.set(distance*Math.sin(az)*Math.cos(el),target+distance*Math.sin(el),distance*Math.cos(az)*Math.cos(el));
 camera.lookAt(0,target,0);renderer.render(scene,camera);
}
buttons[0].onclick=()=>{open=!open;split=false;render()};
buttons[1].onclick=()=>{split=!split;open=false;render()};
buttons[2].onclick=()=>{az=.7;el=.32;zoom=1;open=split=false;render()};
const canvas=renderer.domElement;
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};
canvas.onlostpointercapture=()=>drag=null;
canvas.onpointermove=e=>{
 if(!drag)return;
 az-=(e.clientX-drag[0])*.009;el=T.MathUtils.clamp(el+(e.clientY-drag[1])*.009,-1.5,1.5);
 drag=[e.clientX,e.clientY];render();
};
canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.001),.32,3);render()};
window.onresize=()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();render()};
window.onresize();
const selector=document.querySelector('#part');
const parts=data.models;
const review=group();
for(const [name,vertices] of Object.entries(parts)){
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.computeVertexNormals();
 geometry.center();
 geometry.computeBoundingSphere();
 const model=shape(review,geometry,teal,0,151,0);
 model.rotation.x=-Math.PI/2;
 model.scale.setScalar(132/geometry.boundingSphere.radius);
 model.name=name;
 model.visible=false;
 selector.add(new Option(name,name));
}
selector.onchange=()=>{
 for(const item of [frame,drive,tray,lid,rack,ground])item.visible=!selector.value;
 for(const item of review.children)item.visible=item.name===selector.value;
 buttons[0].hidden=buttons[1].hidden=Boolean(selector.value);
 buttons[2].click();
 document.querySelector('small').textContent=selector.value?'PRINT PART  /  FIT STUDY':'MONOCOPTER  /  REV B';
 document.querySelector('h1').textContent=selector.value||'Axis 290';
};

const slider=document.querySelector('#travel');
const reading=document.querySelector('output');
function pose(){
 const angle=Number(slider.value);
 vanes.forEach(v=>v.rotation.x=angle*Math.PI/180);
 reading.textContent=angle+'°';
 render();
}
slider.oninput=pose;
buttons[2].addEventListener('click',()=>{slider.value=0;pose()});
selector.addEventListener('change',()=>document.querySelector('aside').hidden=Boolean(selector.value));
pose();



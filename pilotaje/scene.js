import {CafeScene} from '../js/scene.js';
const cafe=new CafeScene({items:[]});
const scene=cafe.scene=document.querySelector('a-scene');
if(!scene.hasLoaded) await new Promise(ok=>scene.addEventListener('loaded',ok,{once:true}));
cafe.buildEnvironment();
cafe.buildCounter();
cafe.menuGroup.setAttribute('visible',false);
const group=cafe.entity('a-entity',{position:'0 1.65 -1.05',visible:false});
const tiles=[];
while(document.querySelectorAll('#grid button').length<12) await new Promise(ok=>setTimeout(ok,20));
function action(el,button){
  el.classList.add('clickable');
  el.addEventListener('click',()=>{if(scene.is('vr-mode') && el.object3D.visible && (el===next || group.object3D.visible)) button.click();});
}
const img=new Image();
img.src='pilotaje/carta.webp';
await img.decode();
for(let i=0;i<12;i++){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=320;
  const w=img.width/4,h=img.height/3;
  canvas.getContext('2d').drawImage(img,i%4*w,Math.floor(i/4)*h,w,h,0,0,320,320);
  const position=[(i%4-1.5)*.49,(1-Math.floor(i/4))*.49,0];
  const frame=cafe.plane({position:position.join(' '),width:.48,height:.48,color:'#49372B',parent:group});
  const tile=cafe.imagePlane({position:'0 0 .006',src:canvas.toDataURL(),size:.43,parent:frame});
  action(tile,document.querySelectorAll('#grid button')[i]);
  tiles.push(frame);
}
const confirm=cafe.plane({position:'0 -.92 0',width:.8,height:.26,color:'#187b55',parent:group});
cafe.text({position:'0 0 .01',value:'✓',height:.25,width:.6,parent:confirm});
action(confirm,document.querySelector('#confirm'));
const next=cafe.plane({position:'0 1.55 -1',width:2.1,height:.45,color:'#225745'});
action(next,document.querySelector('#start'));
let label;
function sync(){
  const vr=scene.is('vr-mode');
  const menu=vr&&!document.querySelector('#menu').hidden;
  group.setAttribute('visible',menu);
  tiles.forEach((frame,i)=>frame.setAttribute('material','color',
    document.querySelectorAll('#grid button')[i].ariaPressed==='true'?'#14A96C':'#49372B'));
  const ready=vr&&!document.querySelector('#ready').hidden&&!document.querySelector('#start').hidden;
  next.setAttribute('visible',ready);
  if(label) label.remove();
  if(ready) label=cafe.text({position:'0 0 .01',value:document.querySelector('#statusLine').textContent+' · Iniciar',width:2,height:.38,parent:next});
  if(vr&&!ready&&!menu&&!document.querySelector('#panel').hidden)scene.exitVR();
}
window.addEventListener('pilotupdate',sync);
scene.addEventListener('enter-vr',sync);scene.addEventListener('exit-vr',sync);
const vr=document.querySelector('#vr');
if(await navigator.xr?.isSessionSupported('immersive-vr')){
  vr.hidden=false; vr.onclick=()=>scene.enterVR();
}
sync();

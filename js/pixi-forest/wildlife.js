import {MeshPlane} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import {createRoute} from '../meadow/route.js';
import {paintedGround} from '../pixi-worlds/route.js';

export const path=createRoute('forest',paintedGround);
export const animals=[
  ['stag','red-deer',133,960],['badger','badger',52,1910],['squirrel','red-squirrel',47,630],
  ['owl','tawny-owl',50,0],['fox','red-fox',75,0]
];
const clamp=n=>Math.min(1,Math.max(0,n));
export function createWildlife(stage,textures,lookTexture,reduced,signal){
 const shadow=stage.brush(80,24,c=>{
   c.scale(1,.30);const g=c.createRadialGradient(40,40,0,40,40,40);
   g.addColorStop(0,'#2a3427c7');g.addColorStop(1,'#2a342700');c.fillStyle=g;c.fillRect(0,0,80,80);
 });
 const group=animals.map(([name,species,size,home],i)=>{
   const shade=stage.sprite(shadow,.5,.5),tex=textures[i];
   const mesh=new MeshPlane({texture:tex,verticesX:13,verticesY:12});stage.add(mesh);
   mesh.pivot.set(tex.width*.5,tex.height);
   const buffer=mesh.geometry.getBuffer('aPosition');
   return {name,species,size,home,mesh,shade,buffer,original:buffer.data.slice(),joy:0};
 });
 const looking=stage.sprite(lookTexture,.5,1);
 let guide,lastHero,dir=1,stride=0,rest=0,turn=1,hollow,viewport;
 function draw({time,dt,motionDt,hero,scroll,unit,top,w,h,focus,tint,perch}){
   viewport={w,h};hollow=null;
   const delta=hero.x-(lastHero??hero.x);
   if(Math.abs(delta)>.25)dir=Math.sign(delta);
   if(Math.abs(delta)>650)dir=1;
   lastHero=hero.x;rest=hero.moving?0:rest+dt;
   // The fox takes a lead, then waits for the walkers to close the distance.
   const lead=Math.min(w*unit*.265,195),ahead=lead*(hero.moving?1.03+.25*Math.sin(hero.x/122):.87);
   const goal=hero.x+dir*ahead;
   const step=guide===undefined||Math.abs(goal-guide)>620||reduced?0:(goal-guide)*(1-Math.exp(-dt*(hero.moving?4.1:2.7)));
   guide=guide===undefined||Math.abs(goal-guide)>620||reduced?goal:guide+step;stride+=Math.abs(step)/15;
   turn=reduced?1:turn+(clamp(rest*2.4)-turn)*(1-Math.exp(-dt*7));
   looking.visible=false;
   for(const a of group){
     const fox=a.name==='fox',owl=a.name==='owl',squirrel=a.name==='squirrel';
     a.joy=Math.max(0,a.joy-motionDt*.64);
     const wx=fox?guide:a.home+2690*Math.round((scroll+w*unit*.50-a.home)/2690);
     a.wx=wx;
     const x=owl?perch.x:(wx-scroll)/unit+(fox?dir*focus*.13*w:0);
     const baseline=owl?perch.y:(path.y(wx)-(fox?18:86)-top)/unit;
     const phase=time*(squirrel?2.45:1.55)+a.home;
     const hgt=owl?perch.size:a.size/unit,awake=owl?clamp(.19+a.joy*.96):1;
     const hop=reduced?0:(squirrel?Math.max(0,Math.sin(phase))**8*9:0)+Math.sin(a.joy*Math.PI)*(owl?10:7);
     const y=baseline-hop/unit+(owl?(1-awake)*hgt*.23:0);
     const {mesh,shade}=a,{width:tw,height:th}=mesh.texture;
     const facing=fox?dir:owl?1:hero.x>wx?1:-1;
     const k=hgt/th;
     const opacity=(1-focus)*(owl?perch.visibility:1);
     mesh.visible=opacity>.012&&x>-hgt*1.6&&x<w+hgt*1.6;
     a.box=null;shade.visible=mesh.visible&&!owl;if(!mesh.visible)continue;
     shade.position.set(x,baseline+2/unit);shade.width=hgt*tw/th*.78;shade.height=shade.width*.13;shade.alpha=opacity*.65;
     mesh.position.set(x,y);mesh.scale.set(facing*k,k);mesh.tint=tint;
     mesh.alpha=opacity*(fox?1-turn:owl?.62+.38*awake:1);
     const speed=fox&&dt?clamp(Math.abs(step)/dt/118):0;
     for(let j=0;j<a.original.length;j+=2){
       const ox=a.original[j],oy=a.original[j+1],u=ox/tw,v=oy/th;
       const foot=clamp((v-.62)/.36),neck=clamp((u-.48)*2.5)*(1-v);
       const gait=Math.sin(stride+Math.floor(u*6)*1.62)*speed;
       const swish=reduced?0:(1-clamp(u/.45))*Math.sin(phase+v*3.1);
       const breathe=reduced?0:Math.sin(phase)*.011;
       const bow=a.name==='stag'?clamp(1-Math.abs(wx-hero.x)/390)*.17:0;
       a.buffer.data[j]=ox+tw*(foot*gait*.094+swish*.022+neck*bow*.25);
       a.buffer.data[j+1]=oy+th*(-foot*Math.max(0,gait)*.086+(1-v)*(breathe-a.joy*.072)+neck*bow);
     }
     a.buffer.update();
     let wide=hgt*tw/th;
     if(fox&&turn>.001){
       looking.visible=true;looking.height=hgt;wide=hgt*lookTexture.width/lookTexture.height;
       looking.width=wide;looking.scale.x=Math.abs(looking.scale.x)*dir;
       looking.position.set(x,y);looking.tint=tint;looking.alpha=turn*opacity;
     }
     if(focus<.45)a.box={species:a.species,x:x-wide/2,y:y-hgt,width:wide,height:hgt};
     if(owl&&a.box)hollow={x:perch.x-perch.size*.72,y:perch.y-perch.size*1.18,width:perch.size*1.44,height:perch.size*1.75};
   }
 }
 const visible=()=>group.filter(({box:b})=>b&&b.x>=0&&b.x+b.width<=viewport.w&&b.y>=0&&b.y+b.height<=viewport.h);
 const hit=(b,x,y,pad=7)=>b&&x>=b.x-pad&&x<=b.x+b.width+pad&&y>=b.y-pad&&y<=b.y+b.height+pad;
 function respond(a){a.joy=1;signal(a.name==='owl');return a.species;}
 return {draw,herd:{species:animals.map(a=>a[1]),targets(){
     const targets=visible().reverse();
     if(hollow)targets.sort((a,b)=>Number(b.name==='owl')-Number(a.name==='owl'));
     return targets.map(a=>a.box);
   },
   poke(x,y){const a=hit(hollow,x,y)?group[3]:visible().reverse().find(a=>hit(a.box,x,y));return a?respond(a):null;},
   cheer(){visible().forEach(a=>{a.joy=1;});signal(false);},
   wave(x){const nearest=visible().sort((a,b)=>Math.abs(a.wx-x)-Math.abs(b.wx-x))[0];return nearest?respond(nearest):null;}
 }};
}

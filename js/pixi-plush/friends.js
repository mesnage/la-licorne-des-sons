import {MeshPlane} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import {createRoute} from '../meadow/route.js';
import {paintedGround} from '../pixi-worlds/route.js';
export const route=createRoute('peluches',paintedGround,{total:0});
export const cast=[
 ['cocoa','teddy-cocoa',90,840],['rose','teddy-rose',79,1720],['bunny','plush-bunny',73,1180],
 ['panda','teddy-panda',86,2340],['honey','teddy-honey',80,0]
];
const clamp=x=>Math.min(1,Math.max(0,x));
export function friends(stage,textures,sleeping,reduced,signal){
 const shadow=stage.brush(84,26,c=>{c.scale(1,.31);const g=c.createRadialGradient(42,42,0,42,42,42);
   g.addColorStop(0,'#664354b3');g.addColorStop(1,'#66435400');c.fillStyle=g;c.fillRect(0,0,84,84);});
 const toys=cast.map(([name,species,height,home],i)=>{
   const shade=stage.sprite(shadow,.5,.5),tex=textures[i];
   const mesh=new MeshPlane({texture:tex,verticesX:13,verticesY:12});stage.add(mesh);
   mesh.pivot.set(tex.width*.5,tex.height);const buffer=mesh.geometry.getBuffer('aPosition');
   return {name,species,height,home,mesh,shade,buffer,original:buffer.data.slice(),joy:0};
 });
 const asleep=stage.sprite(sleeping,.5,1);
 let guide,lastHero,dir=1,stride=0,rest=0,bedtime=false,viewW=0,viewH=0;
 function draw({time,dt,motionDt,hero,scroll,unit,top,w,h,focus,tint,tent}){
   viewW=w;viewH=h;bedtime=tent.arrival>.92;
   const delta=hero.x-(lastHero??hero.x);if(Math.abs(delta)>.1)dir=Math.sign(delta);if(Math.abs(delta)>650)dir=1;
   lastHero=hero.x;rest=hero.moving?0:rest+dt;
   const goal=hero.x+dir*Math.min(w*unit*.265,177);
   const snap=guide===undefined||Math.abs(goal-guide)>620||reduced;
   const step=snap?0:(goal-guide)*(1-Math.exp(-dt*3.3));
   guide=snap?goal:guide+step;stride+=Math.abs(step)/14;
   asleep.visible=false;
   for(const a of toys){
     a.joy=Math.max(0,a.joy-motionDt*.64);
     const honey=a.name==='honey',bunny=a.name==='bunny',atTent=a.name==='panda';
     const wx=honey?guide:a.home+2930*Math.round((scroll+w*unit*.5-a.home)/2930);
     const x=atTent?tent.x:(wx-scroll)/unit;
     const floor=atTent?tent.y:(route.y(wx)-(honey?22:76)-top)/unit;
     const size=a.height/unit*(atTent?.88:1),phase=time*1.8+a.home;
     const nap=honey?clamp((rest-2.8)/1.1)*(1-a.joy):0;
     const hop=reduced?0:(bunny?Math.max(0,Math.sin(phase))**6*18:0)+10*Math.sin(a.joy*Math.PI);
     const speed=honey&&dt?clamp(Math.abs(step)/dt/116):0;
     const y=floor-hop/unit,direction=honey?dir:hero.x>wx?1:-1;
     const {mesh,shade}=a,{width:tw,height:th}=mesh.texture;
     a.box=null;mesh.visible=shade.visible=focus<.99&&x>-size&&x<w+size;if(!mesh.visible)continue;
     shade.position.set(x,floor+1/unit);shade.width=size*tw/th*.88;shade.height=shade.width*.15;shade.alpha=.52*(1-focus);
     mesh.position.set(x,y);mesh.scale.set(direction*size/th,size/th);mesh.alpha=(1-focus)*(1-nap);mesh.tint=tint;
     for(let j=0;j<a.original.length;j+=2){
       const ox=a.original[j],oy=a.original[j+1],u=ox/tw,v=oy/th;
       const foot=clamp((v-.59)/.36),gait=Math.sin(stride+Math.floor(u*4)*1.8)*speed;
       const paw=a.name==='cocoa'?clamp((u-.56)*3.)*(1-v)*(.25+.75*a.joy):0;
       const ears=bunny?(1-v)*(1-v)*Math.sin(phase)*.036:0;
       a.buffer.data[j]=ox+tw*(foot*gait*.094+(reduced?0:paw*Math.sin(phase*3.)*.13+ears));
       a.buffer.data[j+1]=oy+th*(-foot*Math.max(0,gait)*.072+(1-v)*((reduced?0:Math.sin(phase)*.012)-.08*a.joy)-paw*.11);
     }
     mesh.rotation=honey&&!reduced?Math.sin(stride)*speed*.052:0;a.buffer.update();
     let wide=size*tw/th,boxHeight=size;
     if(nap>.001){
       asleep.visible=true;asleep.height=size*.73;wide=asleep.height*sleeping.width/sleeping.height;asleep.width=wide;
       asleep.scale.x=Math.abs(asleep.scale.x)*dir;asleep.position.set(x,y);asleep.tint=tint;asleep.alpha=nap*(1-focus);
       if(nap>.5)boxHeight=asleep.height;
     }
     a.wx=atTent?scroll+x*unit:wx;
     if(focus<.45)a.box={species:a.species,x:x-wide/2,y:y-boxHeight,width:wide,height:boxHeight};
   }
 }
 const visible=()=>toys.filter(({box:b})=>b&&b.x>=0&&b.x+b.width<=viewW&&b.y>=0&&b.y+b.height<=viewH);
 function respond(a){a.joy=1;if(a.name==='honey')rest=0;signal();return a.species;}
 return {draw,herd:{species:cast.map(a=>a[1]),targets(){const list=visible().reverse();if(bedtime)list.sort((a,b)=>Number(b.name==='panda')-Number(a.name==='panda'));return list.map(a=>a.box);},
   poke(x,y){const a=visible().reverse().find(({box:b})=>x>=b.x-8&&x<=b.x+b.width+8&&y>=b.y-8&&y<=b.y+b.height+8);return a?respond(a):null;},
   cheer(){visible().forEach(a=>{a.joy=1;});signal();},wave(x){const nearest=visible().sort((a,b)=>Math.abs(a.wx-x)-Math.abs(b.wx-x))[0];return nearest?respond(nearest):null;}
 }};
}

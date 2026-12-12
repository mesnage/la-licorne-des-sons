import {MeshPlane} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import {createRoute} from '../meadow/route.js';

export const route=createRoute('peluches',()=>501,{total:0});
export const cast=[
 ['cocoa','teddy-cocoa',90,733],['rose','teddy-rose',79,1860],['bunny','plush-bunny',73,1280],
 ['panda','teddy-panda',86,2340],['honey','teddy-honey',80,0]
];
const clamp=x=>Math.min(1,Math.max(0,x));
function jackInTheBox(stage){
 const spring=stage.sprite(stage.brush(56,128,c=>{
   c.beginPath();
   for(let y=2;y<127;y++){
     const x=28+22*Math.sin((y-2)*Math.PI*10/124);
     c.lineTo(x,y);
   }
   c.lineWidth=7;c.strokeStyle='#654331';c.stroke();
   c.lineWidth=3;c.strokeStyle='#ffdc8c';c.stroke();
 }),.5,1);
 const box=stage.sprite(stage.brush(144,70,c=>{
   const finish=c.createLinearGradient(0,0,144,0);
   finish.addColorStop(0,'#763635');finish.addColorStop(.4,'#d33e30');finish.addColorStop(1,'#96352f');
   c.fillStyle=finish;c.fillRect(6,7,132,60);
   c.fillStyle='#ffcc70';c.fillRect(0,4,144,9);c.fillRect(6,60,132,5);
   c.fillStyle='#692f27';c.fillRect(4,0,136,5);
   for(const x of [30,72,114]){
     c.beginPath();
     for(let i=0;i<10;i++){
       const r=i%2?8:20;
       c.lineTo(x+r*Math.sin(i*Math.PI/5),36-r*Math.cos(i*Math.PI/5));
     }
     c.fillStyle='#ffe290';c.fill();
   }
 }),.5,1);
 return (x,floor,y,unit,tint,alpha)=>{
   box.position.set(x,floor);box.scale.set(.5/unit);
   spring.position.set(x,floor-30/unit);spring.width=25/unit;
   spring.height=spring.y-y+29/unit;
   box.tint=spring.tint=tint;box.alpha=spring.alpha=alpha;
   box.visible=spring.visible=alpha>.01;
 };
}

export function friends(stage,textures,sleeping,reduced,signal){
 const shadow=stage.brush(84,26,c=>{c.scale(1,.31);const g=c.createRadialGradient(42,42,0,42,42,42);
   g.addColorStop(0,'#664354b3');g.addColorStop(1,'#66435400');c.fillStyle=g;c.fillRect(0,0,84,84);});
 const popUp=jackInTheBox(stage);
 const toys=cast.map(([name,species,height,home],i)=>{
   const shade=stage.sprite(shadow,.5,.5),tex=textures[i];
   const mesh=new MeshPlane({texture:tex,verticesX:13,verticesY:12});stage.add(mesh);
   mesh.pivot.set(tex.width*.5,tex.height);const buffer=mesh.geometry.getBuffer('aPosition');
   return {name,species,height,home,mesh,shade,buffer,original:buffer.data.slice(),joy:0};
 });
 const asleep=stage.sprite(sleeping,.5,1);
 let guide,lastHero,dir=1,stride=0,rest=0,bedtime=false,viewW=0,viewH=0;
 function draw({time,dt,motionDt,hero,scroll,unit,top,w,h,focus,tint,tent,standalone}){
   viewW=w;viewH=h;bedtime=tent.arrival>.92;
   const delta=hero.x-(lastHero??hero.x);if(Math.abs(delta)>.1)dir=Math.sign(delta);if(Math.abs(delta)>400)dir=1;
   lastHero=hero.x;rest=hero.moving||Math.abs(delta)>400?0:rest+dt;
   const goal=hero.x+dir*Math.min(w*unit*.265,standalone?125:177);
   const snap=guide===undefined||Math.abs(delta)>400||reduced;
   const step=snap?0:(goal-guide)*(1-Math.exp(-dt*3.3));
   guide=snap?goal:guide+step;stride+=Math.abs(step)/14;
   asleep.visible=false;
   for(const a of toys){
     a.joy=Math.max(0,a.joy-motionDt*.64);
     const honey=a.name==='honey',bunny=a.name==='bunny',atTent=a.name==='panda';
     const wx=honey?guide:a.home+2930*Math.round((scroll+w*unit*.5-a.home)/2930);
     const x=atTent?tent.x:(wx-scroll)/unit;
     const floor=atTent?tent.y:((honey&&!standalone?490:424)-top)/unit;
     const size=a.height/unit*(atTent?.88:1),phase=time*1.8+a.home;
     const nap=honey?clamp((rest-2.8)/1.1)*(1-a.joy):0;
     const pulse=a.joy>0?(1-a.joy)*1.56:time%3.1;
     const rebound=reduced?0:Math.exp(-pulse*3.4)*Math.sin(pulse*12);
     const hop=bunny?30+52*rebound:0;
     const nod=reduced?0:Math.sin(a.joy*Math.PI*2)*a.joy;
     const speed=honey&&dt?clamp(Math.abs(step)/dt/116):0;
     const y=floor-hop/unit,direction=honey?dir:bunny?1:-1;
     const {mesh,shade}=a,{width:tw,height:th}=mesh.texture;
     a.box=null;
     mesh.visible=shade.visible=focus<.99&&x>-size&&x<w+size;
     if(bunny)popUp(x,floor,y,unit,tint,mesh.visible?1-focus:0);
     if(!mesh.visible)continue;
     shade.position.set(x,floor+1/unit);shade.width=size*tw/th*.88;shade.height=shade.width*.15;shade.alpha=.78*(1-focus);
     mesh.position.set(x,y);mesh.scale.set(direction*size/th,size/th);mesh.alpha=(1-focus)*(1-nap);mesh.tint=tint;
     for(let j=0;j<a.original.length;j+=2){
       const ox=a.original[j],oy=a.original[j+1],u=ox/tw,v=oy/th;
       const foot=clamp((v-.59)/.36),gait=Math.sin(stride+Math.floor(u*4)*1.8)*speed;
       const paw=a.name==='cocoa'?clamp((u-.56)*3.)*(1-v)*(.55+.45*a.joy):0;
       const ears=bunny?(1-v)*(1-v)*Math.sin(phase)*.036:0;
       a.buffer.data[j]=ox+tw*(foot*gait*.094+(reduced?0:paw*Math.sin(phase*3.)*.13+ears));
       a.buffer.data[j+1]=oy+th*(-foot*Math.max(0,gait)*.072+(1-v)*((reduced?0:Math.sin(phase)*.012)-.085*nod)-paw*.11);
     }
     mesh.rotation=bunny?-.21*rebound:0;a.buffer.update();
     let wide=size*tw/th,boxHeight=size;
     if(nap>.001){
       asleep.visible=true;asleep.height=size*.73;wide=asleep.height*sleeping.width/sleeping.height;asleep.width=wide;
       asleep.scale.x=Math.abs(asleep.scale.x)*dir;asleep.position.set(x,y);asleep.tint=tint;asleep.alpha=nap*(1-focus);
       if(nap>.5)boxHeight=asleep.height;
     }
     a.wx=atTent?scroll+x*unit:wx;
     if(focus<.45)a.box={species:a.species,x:x-wide/2,y:y-boxHeight,width:wide,height:boxHeight+hop/unit};
   }
 }
 const visible=()=>toys.filter(({box:b})=>b&&b.x>=0&&b.x+b.width<=viewW&&b.y>=0&&b.y+b.height<=viewH);
 function respond(a){a.joy=1;if(a.name==='honey')rest=0;signal();return a.species;}
 return {draw,herd:{species:cast.map(a=>a[1]),targets(){const list=visible().reverse();if(bedtime)list.sort((a,b)=>Number(b.name==='panda')-Number(a.name==='panda'));return list.map(a=>a.box);},
   poke(x,y){const a=visible().reverse().find(({box:b})=>x>=b.x-8&&x<=b.x+b.width+8&&y>=b.y-8&&y<=b.y+b.height+8);return a?respond(a):null;},
   cheer(){visible().forEach(a=>{a.joy=1;});signal();},wave(x){const nearest=visible().sort((a,b)=>Math.abs(a.wx-x)-Math.abs(b.wx-x))[0];return nearest?respond(nearest):null;}
 }};
}

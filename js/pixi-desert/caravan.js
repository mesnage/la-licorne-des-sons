import {MeshPlane} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import {createRoute} from '../meadow/route.js';
import {paintedGround} from '../pixi-worlds/route.js';

export const route=createRoute('desert',paintedGround);
export const cast=[
 ['camel','camel',146,965],['tortoise','desert-tortoise',37,1770],
 ['meerkat','meerkat',58,690],['jerboa','jerboa',47,2140],['fennec','fennec',68,0]
];
const clamp=n=>Math.min(1,Math.max(0,n));
export function createCaravan(stage,textures,seated,reduced,signal){
 const shadow=stage.brush(84,26,c=>{
   c.scale(1,.31);const g=c.createRadialGradient(42,42,0,42,42,42);
   g.addColorStop(0,'#62405ba3');g.addColorStop(1,'#62405b00');c.fillStyle=g;c.fillRect(0,0,84,84);
 });
 const group=cast.map(([name,species,height,home],i)=>{
   const shade=stage.sprite(shadow,.5,.5),tex=textures[i];
   const mesh=new MeshPlane({texture:tex,verticesX:13,verticesY:12});stage.add(mesh);
   mesh.pivot.set(tex.width*.5,tex.height);const buffer=mesh.geometry.getBuffer('aPosition');
   return {name,species,height,home,mesh,shade,buffer,original:buffer.data.slice(),joy:0};
 });
 const sitter=stage.sprite(seated,.5,1);
 let guide,lastHero,dir=1,stride=0,sit=0,rest=0,viewW=0,viewH=0,atPool=false;
 function draw({time,dt,motionDt,hero,scroll,unit,top,w,h,focus,tint,pond}){
   viewW=w;viewH=h;atPool=pond.arrival>.94;
   const delta=hero.x-(lastHero??hero.x);
   if(Math.abs(delta)>.1)dir=Math.sign(delta);
   if(Math.abs(delta)>650)dir=1;
   lastHero=hero.x;rest=hero.moving?0:rest+dt;
   const lead=Math.min(w*unit*.265,196);
   const goal=hero.x+dir*lead*(hero.moving?1.09+.13*Math.cos(hero.x*.012):.89);
   const teleport=guide===undefined||Math.abs(goal-guide)>620||reduced;
   const step=teleport?0:(goal-guide)*(1-Math.exp(-dt*3.4));
   guide=teleport?goal:guide+step;stride+=Math.abs(step)/14;
   const listen=reduced?1:clamp((rest-.48)*2.);
   sit=reduced?1:sit+(listen-sit)*(1-Math.exp(-dt*6.5));sitter.visible=false;
   for(const a of group){
     a.joy=Math.max(0,a.joy-motionDt*.64);
     const fox=a.name==='fennec',mouse=a.name==='jerboa',camel=a.name==='camel',sentinel=a.name==='meerkat';
     const atWater=mouse&&atPool;
     const pace=camel?time*8:a.name==='tortoise'?time*2.6:0;
     const wx=fox?guide:a.home+pace+2690*Math.round((scroll+w*unit*.50-a.home-pace)/2690);
     const x=atWater?pond.x+pond.rx*.32:(wx-scroll)/unit;
     const y0=atWater?pond.y+pond.ry*.96:(route.y(wx)-(fox?18:camel?99:68)-top)/unit;
     const hgt=a.height/unit*(atWater?.85:1),phase=time*2.15+a.home;
     const jump=reduced?0:mouse?Math.max(0,Math.sin(time*1.52))**7*25+Math.sin(a.joy*Math.PI)*29:0;
     const y=y0-jump/unit,opacity=1-focus;
     const {mesh,shade}=a,{width:tw,height:th}=mesh.texture;
     const facing=fox?dir:camel||a.name==='tortoise'?1:hero.x>wx?1:-1;
     mesh.visible=opacity>.012&&x>-hgt*1.7&&x<w+hgt*1.7;shade.visible=mesh.visible;a.box=null;
     if(!mesh.visible)continue;
     shade.position.set(x,y0+2/unit);shade.width=hgt*tw/th*.82;shade.height=shade.width*.14;shade.alpha=opacity*(.57-jump*.005);
     mesh.position.set(x,y);mesh.scale.set(facing*hgt/th,hgt/th);mesh.alpha=opacity*(fox?1-sit:1);mesh.tint=tint;
     const speed=fox&&dt?clamp(Math.abs(step)/dt/118):camel&&!reduced?.31:0;
     for(let j=0;j<a.original.length;j+=2){
       const ox=a.original[j],oy=a.original[j+1],u=ox/tw,v=oy/th;
       const foot=clamp((v-.62)/.36),neck=clamp((u-.48)*2.5)*(1-v);
       const gait=Math.sin((camel?time*2.1:stride)+Math.floor(u*6)*1.62)*speed;
       const breathe=reduced?0:Math.sin(phase)*.010;
       const bow=camel?clamp(1-Math.abs(wx-hero.x)/410)*.24:0;
       const listen=sentinel?a.joy*.17:0;
       a.buffer.data[j]=ox+tw*(foot*gait*.094+neck*bow*.25+(fox&&!reduced?(1-v)*Math.sin(phase)*.021:0));
       a.buffer.data[j+1]=oy+th*(-foot*Math.max(0,gait)*.086+(1-v)*(breathe-a.joy*.055-listen)+neck*bow);
     }
     a.buffer.update();let wide=hgt*tw/th,boxHeight=hgt;
     if(fox&&sit>.001){
       sitter.visible=true;sitter.height=hgt*(1+.035*a.joy);wide=sitter.height*seated.width/seated.height;
       sitter.width=wide;sitter.scale.x=Math.abs(sitter.scale.x)*dir;sitter.position.set(x,y);
       sitter.rotation=reduced?0:.073*Math.sin(a.joy*Math.PI)*dir;sitter.tint=tint;sitter.alpha=opacity*sit;boxHeight=sitter.height;
     }
     a.wx=atWater?scroll+x*unit:wx;
     if(focus<.45)a.box={species:a.species,x:x-wide/2,y:y-boxHeight,width:wide,height:boxHeight};
   }
 }
 const visible=()=>group.filter(({box:b})=>b&&b.x>=0&&b.x+b.width<=viewW&&b.y>=0&&b.y+b.height<=viewH);
 function respond(a){a.joy=1;signal();return a.species;}
 return {draw,herd:{species:cast.map(a=>a[1]),targets(){const list=visible().reverse();if(atPool)list.sort((a,b)=>Number(b.name==='jerboa')-Number(a.name==='jerboa'));return list.map(a=>a.box);},
   poke(x,y){const a=visible().reverse().find(({box:b})=>x>=b.x-8&&x<=b.x+b.width+8&&y>=b.y-8&&y<=b.y+b.height+8);return a?respond(a):null;},
   cheer(){visible().forEach(a=>{a.joy=1;});signal();},wave(x){const nearest=visible().sort((a,b)=>Math.abs(a.wx-x)-Math.abs(b.wx-x))[0];return nearest?respond(nearest):null;}
 }};
}

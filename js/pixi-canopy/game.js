import {createPaintedStage} from '../pixi-stage.js';
import {canopyAir} from './air.js';
import {sky} from './light.js';
import {createBough,route,trunkPitch,trunkOrigin} from './bough.js';
import {scenery,trees} from './scenery.js';
import {macaws} from './macaws.js';

const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
export async function createCanopy(view,reduced,{dress,lightCast}){
 const size=new Float32Array(2);
 const names=['gorge','citadel','kapok','fork','liana','limb','body','wing','scarlet','gold','crowns','body-gold','wing-gold','landing','gateway'];
 const urls=names.map(n=>'assets/pixi-canopy/'+n+'.webp');
 urls.push('assets/pixi-jungle/bromeliad.webp');
 const stage=await createPaintedStage(view,urls,sky,{},{maxDensity:2,maxEdge:2560});
 const [city,kapok,fork,liana,bark,body,wing,scarlet,gold,crowns,goldBody,goldWing,terrace,,bloom]=stage.textures;
 let scene,branch,birds,air;
 try{
   scene=scenery(stage,size);
   birds=macaws(stage,[[body,wing],[goldBody,goldWing]],[scarlet,gold],bark,reduced);
   const stragglers=birds.flight(12,.14,-1,.88);
   const ridge=scene.painting(crowns,5,.43);
   const citadel=scene.painting(city,0,.20);
   const canopy=scene.painting(crowns,3,.20);
   const outbound=birds.flight(29,.25,1,.48);
   const middle=trees(scene,[kapok,fork],false);
   const returning=birds.flight(21,.48,-1,.32);
   air=canopyAir(stage,size,reduced);
   const vines=Array.from({length:3},()=>scene.painting(liana,2,0));
   const parents=trees(scene,[kapok,fork],true);
   const epiphytes=Array.from({length:6},()=>scene.painting(bloom,6,0));
   const roost=birds.residents();
   branch=createBough(stage,bark,size);
   const landing=scene.painting(terrace,4,0);
   const glow=stage.brush(64,64,c=>{
     const g=c.createRadialGradient(32,32,0,32,32,32);
     g.addColorStop(0,'#fffdd1');g.addColorStop(.13,'#fff2a1ed');g.addColorStop(.40,'#edee816a');g.addColorStop(1,'#daef8c00');
     c.fillStyle=g;c.fillRect(0,0,64,64);
   });
   const lamp=stage.sprite(glow,.5,.5);
   let time=0,focus=0,flash=0,grade,last='',doorFloor=.45;
   function draw({dt=0,hero={x:320},scroll=0,unit=1,top=0,question=false,horn}){
     const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);
     if(reduced){
       const pose=[w,h,scroll,unit,top,hero.x,question,horn?.x,horn?.y].join('/');
       if(last===pose&&!flash&&!birds.reacting())return;last=pose;
     }else time+=dt;
     flash=Math.max(0,flash-dt*.72);
     focus=reduced||!dt?Number(question):focus+(Number(question)-focus)*(1-Math.exp(-dt*15));
     const stops=Math.max(0,(hero.x-320)/640);
     const day=stops&&stops%10<.00001?1:(stops%10)/10;
     const night=smooth(.71,.965,day),dusk=smooth(.40,.69,day)*(1-smooth(.73,.93,day));
     size.set([w,h]);stage.camera.set([scroll,unit,top,doorFloor]);stage.weather.set([time,day,flash,focus]);
     const shade=night*(1-.39*focus);
     const tint=(255-Math.round(113*shade))*65536+(255-Math.round(95*shade+33*dusk))*256+255-Math.round(52*shade+53*dusk);
     const frame={w,h,dt,time,unit,top,scroll,night,focus,tint};
     const center=scroll+w*unit*.5;
     const ridgeY=h*.56,cityH=Math.min(h*.395,355/unit),cityW=cityH*city.width/city.height;
     // Both the masonry and its underlying ridge use the same world-space projection.
     const cx=w*.5+(172-center*.148)/unit;
     ridge(0,ridgeY-cityH*.83,w,h*.85,cx/w,1);
     citadel(cx-cityW*.5,ridgeY-cityH*.88,cityW,cityH,0,1-focus*.28);
     canopy(0,ridgeY-cityH*.23,w,h*.60,0,1);
     stragglers(frame);outbound(frame);middle(frame);returning(frame);parents(frame);
     // Epiphytes grow in moss pockets along the rear lip, sharing its slope and camera.
     const firstPlant=Math.floor(scroll/526)-1;
     epiphytes.forEach((place,i)=>{
       const cell=firstPlant+i,wx=cell*526+104+Math.sin(cell*13.8)*77;
       const width=(151+33*Math.cos(cell*3.1))/unit,height=width*bloom.height/bloom.width;
       const dir=cell%2===0?1:-1;
       place((wx-scroll)/unit-width*.49*dir,(route.y(wx)-top-12)/unit-height*.98,
         width*dir,height,cell,1-focus);
     });
     roost(frame);
     branch.draw(scroll,w*unit);
     const landingH=Math.max((h*(1-doorFloor)+8)/.77,w*.51),landingW=Math.max(w+4,landingH*1.5);
     landing((w-landingW)*.5,h*doorFloor-landingH*.23,landingW,landingH,0,focus);
     const first=Math.floor((scroll-trunkOrigin)/trunkPitch)-1;
     for(const [i,drawVine] of vines.entries()){
       const id=first+i,wx=trunkOrigin+id*trunkPitch,dir=id%2===0?1:-1;
       const height=1180+110*(.5+.5*Math.sin(id*13.47));
       const width=(284+42*Math.cos(id*3.03))/unit;
       const x=(wx-scroll+dir*.17*height)/unit;
       drawVine(x,(route.y(wx)-height*.40-top)/unit,width*dir,width*liana.height/liana.width,id,1-focus*.88);
     }
     grade?.((.07+.81*night+.19*dusk)*(1-.42*focus));
     lamp.position.set(horn?.x??0,horn?.y??0);lamp.scale.set(1.82/unit);lamp.alpha=horn?night*.69*(1-focus):0;
     stage.render(w,h);
   }
   draw({});
   return {route,companionLane:9,road:'gpu',ownsArrivalLight:true,draw,fauna:birds.fauna,cheer(){flash=1;},
     paintHouse({el,g,dw,dh}){
       el('image',{href:'assets/pixi-canopy/gateway.webp',x:-dw*.72,y:-dh*1.24,width:dw*1.44,height:dh*1.29,preserveAspectRatio:'none'},g);
     },
     lightCast(...args){grade=lightCast(...args);},
     dressFork(parts){doorFloor=Math.min(...parts.doors.map(d=>d.y))/Math.max(1,parts.layout.h);dress(parts);parts.paths.setAttribute('opacity','0');parts.deco.setAttribute('display','none');},
     destroy(){if(stage.destroyed)return;stage.destroy();branch.destroy();air.destroy();scene.destroy();}};
 }catch(error){stage.destroy();branch?.destroy();air?.destroy();scene?.destroy();birds?.fauna.destroy();throw error;}
}

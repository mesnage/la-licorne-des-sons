import {Assets} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import {createPaintedStage} from '../pixi-stage.js';
import {crossings} from './crossings.js';
import {sky} from './sky.js';

import {flyingBirds} from './flock.js';

export async function createVoyage(view,reduced,{dress,lightCast}){
 const atlas='assets/pixi-clouds/voyage.webp',size=new Float32Array(2);
 const stage=await createPaintedStage(view,[atlas],sky);
 let release,birds;
 try{
   release=crossings(stage,Assets.get(atlas),size);
   birds=flyingBirds(stage,reduced);
   const glow=stage.brush(64,64,ctx=>{
     const g=ctx.createRadialGradient(32,32,0,32,32,32);
     g.addColorStop(0,'#fffae8');g.addColorStop(.14,'#fff0ccaa');
     g.addColorStop(.5,'#edd5ff42');g.addColorStop(1,'#c7cfff00');
     ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
   });
   const motes=Array.from({length:reduced?0:21},()=>stage.sprite(glow,.5,.5));
   const lamp=stage.sprite(glow,.5,.5);
   let time=0,focus=0,flash=0,grade,lastPose='';
   function draw({dt=0,scroll=0,unit=1,top=0,hero={x:320},question=false,horn}){
     const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);
     if(reduced){
       const pose=[w,h,scroll,unit,top,hero.x,question,horn?.x,horn?.y].join('/');
       if(pose===lastPose&&!flash&&!birds.reacting())return;
       lastPose=pose;
     }else time+=dt;
     flash=Math.max(0,flash-dt*.72);
     focus=reduced||!dt?Number(question):focus+(Number(question)-focus)*(1-Math.exp(-dt*6.4));
     const stops=Math.max(0,(hero.x-320)/640);
     const day=stops&&stops%10<.00001?1:(stops%10)/10;
     const night=Math.max(0,Math.min(1,(day-.75)/.22));
     size.set([w,h]);stage.camera.set([scroll,unit,top,hero.x]);stage.weather.set([time,day,flash,focus]);
     birds.draw({time,dt,w,h,scroll,unit,focus,night});
     grade?.((.08+.78*night)*(1-.5*focus));
     for(const [i,s] of motes.entries()){
       const z=.23+(i%5)*.11;
       const x=i*.618+time*.018*z-scroll*z/(w*unit);
       s.position.set((x-Math.floor(x))*w,h*(.18+(i*.417%1)*.70)+Math.sin(time*.49+i)*10/unit);
       s.scale.set((.039+.048*z)/unit);
       s.alpha=(.26+.2*Math.sin(i+time*.79)+flash*.28)*(1-focus);
     }
     lamp.position.set(horn?.x??0,horn?.y??0);
     lamp.scale.set(1.8/unit);lamp.alpha=horn?night*.69*(1-focus):0;
     stage.render(w,h);
   }
   draw({});
   return {herd:birds.herd,road:'gpu',ownsArrivalLight:true,draw,cheer(){flash=1;},
     lightCast(...args){grade=lightCast(...args);},
     dressFork(parts){dress(parts);parts.paths.setAttribute('opacity','0');parts.deco.setAttribute('display','none');},
     destroy(){if(stage.destroyed)return;stage.destroy();birds.destroy();release();}};
 }catch(error){stage.destroy();birds?.destroy();release?.();throw error;}
}

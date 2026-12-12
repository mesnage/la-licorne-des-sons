import {createPaintedStage} from '../pixi-stage.js';
import {createTrail} from '../pixi-kingdom/trail.js';
import {createRoute} from '../meadow/route.js';
import {paintedGround,paintedRoadWidth} from '../pixi-worlds/route.js';
import {meadowSky} from './sky.js';
import {butterflies} from './butterflies.js';
import {flowerRows} from './wildflowers.js';
import {trailPaint} from './trail.js';

const route=createRoute('meadow',paintedGround);
const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};

export async function createMeadow(view,reduced,{dress,lightCast}){
 const size=new Float32Array(2);
 const stage=await createPaintedStage(view,['assets/pixi-meadow/valley.webp','assets/pixi-meadow/wildflowers.webp'],meadowSky,{},{maxDensity:2,maxEdge:2560});
 let flowers,trail;
 try{
   flowers=flowerRows(stage,stage.textures[0],size,route);
   flowers.add(1,57,-86,18);
   flowers.add(1,77,-54,27);
   trail=createTrail(stage,route,trailPaint);
   flowers.add(1,98,96,44);
   const insects=butterflies(stage,route,reduced);
   flowers.add(1.16,150,0,131);
   const glow=stage.brush(64,64,c=>{
     const g=c.createRadialGradient(32,32,0,32,32,32);
     g.addColorStop(0,'#fffbe6');g.addColorStop(.13,'#fff5bcdc');
     g.addColorStop(.39,'#ffee8b64');g.addColorStop(1,'#eaffe500');
     c.fillStyle=g;c.fillRect(0,0,64,64);
   });
   const fireflies=Array.from({length:reduced?0:30},()=>stage.sprite(glow,.5,.5)),lamp=stage.sprite(glow,.5,.5);
   let time=0,focus=0,flash=0,grade,lastPose='',lastWildlifeLight='';
   function draw({dt=0,scroll=0,top=0,unit=1,hero={x:320},question=false,horn}){
     const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);
     if(reduced){
       const pose=[w,h,scroll,top,unit,hero.x,question,horn?.x,horn?.y].join('/');
       if(pose===lastPose&&!flash)return;
       lastPose=pose;
     }else time+=dt;
     flash=Math.max(0,flash-dt*.72);
     focus=reduced||!dt?Number(question):focus+(Number(question)-focus)*(1-Math.exp(-dt*6.4));
     const stops=Math.max(0,(hero.x-320)/640);
     const day=stops&&stops%10<.00001?1:(stops%10)/10;
     const sunset=smooth(.46,.725,day)*(1-smooth(.755,.925,day)),night=smooth(.745,.947,day);
     size.set([w,h]);
     stage.camera.set([scroll,unit,top,0]);
     stage.weather.set([time,day,flash,focus]);
     flowers.draw(scroll,w*unit);
     const wildlifeLight=(1-.48*night-.12*sunset).toFixed(2);
     if(wildlifeLight!==lastWildlifeLight){
       view.style.setProperty('--meadow-wildlife-light',wildlifeLight);lastWildlifeLight=wildlifeLight;
     }
     trail.draw(scroll,top,unit,w,h,[1-.09*sunset-.59*night,1-.28*sunset-.49*night,1-.37*sunset-.39*night],focus);
     insects({time,scroll,unit,w,h,top,focus,night,flash});
     grade?.((.06+.82*night+.19*sunset)*(1-.4*focus));
     for(const [i,s] of fireflies.entries()){
       const z=.23+(i%6)*.12,phase=i*2.39+time*(.54+z*.27);
       const drift=i*.618+time*.007*z-scroll*z/(w*unit);
       s.position.set((drift-Math.floor(drift))*w,h*(.41+(i*.367%1)*.52)+Math.sin(phase)*11/unit);
       s.scale.set((.039+night*.108+flash*.046+z*.035)/unit);
       s.alpha=(.16+.63*night+.28*flash)*(.18+.82*(.5+.5*Math.sin(phase+i))**2)*(1-focus);
     }
     lamp.position.set(horn?.x??0,horn?.y??0);
     lamp.scale.set(1.75/unit);lamp.alpha=horn?night*.69*(1-focus):0;
     stage.render(w,h);
   }
   draw({});
   return {route,groundLane:(x,lane)=>route.y(x)-paintedRoadWidth(x)*.63-20*(1-lane),road:'gpu',ownsArrivalLight:true,draw,cheer(){flash=1;},
     lightCast(...args){grade=lightCast(...args);},
     dressFork(parts){dress(parts);parts.paths.setAttribute('opacity','0');parts.deco.setAttribute('display','none');},
     destroy(){if(stage.destroyed)return;stage.destroy();trail.destroy();flowers.destroy();}};
 }catch(error){stage.destroy();trail?.destroy();flowers?.destroy();throw error;}
}

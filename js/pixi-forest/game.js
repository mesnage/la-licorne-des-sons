import {createPaintedStage} from '../pixi-stage.js';
import {paintedFraming} from '../pixi-worlds/camera.js';
import {createTrail} from '../pixi-kingdom/trail.js';
import {woodland,forestTrail} from './paint.js';
import {animals,createWildlife,path} from './wildlife.js';

const clamp=x=>Math.max(0,Math.min(1,x)),wrap=x=>x-Math.floor(x);
const smooth=x=>{const n=clamp(x);return n*n*(3-2*n);};

export async function createForest(view,reduced,{dress,lightCast}){
 const frame=new Float32Array(4);
 const urls=['wood','oak',...animals.map(a=>a[0]),'fox-look','ferns','bells','bough'].map(n=>'assets/pixi-forest/'+n+'.webp');
 const stage=await createPaintedStage(view,urls,woodland,{uForest:{value:frame,type:'vec4<f32>'}});
 let trail;
 try{
   trail=createTrail(stage,path,forestTrail);
   const oak=stage.sprite(stage.textures[0],.5,1);
   const halo=stage.brush(64,64,c=>{
     const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fffbd9');g.addColorStop(.09,'#fff3ad');
     g.addColorStop(.24,'#ffe778ac');g.addColorStop(.53,'#ffdb4f38');g.addColorStop(1,'#f6c84900');
     c.fillStyle=g;c.fillRect(0,0,64,64);
   });
   const oakLight=stage.sprite(halo,.5,.5);
   let wave=0,time=0,focus=0,grade,last='',destroyed=false;
   const signal=owl=>{wave=owl?1:Math.max(.82,wave);};
   const wildlife=createWildlife(stage,stage.textures.slice(1,6),stage.textures[6],reduced,signal);
   const foreground=stage.textures.slice(7,9).map((tex,i)=>stage.sprite(tex,i,1));
   const bough=stage.sprite(stage.textures[9],0,0);
   const swarm=Array.from({length:reduced?24:58},()=>stage.sprite(halo,.5,.5));
   const hornLamp=stage.sprite(halo,.5,.5);
   function draw({dt=0,scroll=0,unit=1,top=0,hero={x:320,moving:false},horn,question=false}){
     if(destroyed)return;
     const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight),motionDt=dt;
     if(reduced){const pose=[w,h,scroll,unit,top,hero.x,question,wave].join('/');
       if(last===pose&&!wave)return;last=pose;dt=0;}
     time+=dt;wave=Math.max(0,wave-motionDt*.33);
     focus=dt?focus+(Number(question)-focus)*(1-Math.exp(-dt*6)):Number(question);
     const stops=Math.max(0,(hero.x-320)/640);
     const day=stops>0&&stops%10<.00001?1:(stops%10)/10,night=smooth((day-.53)/.47);
     const hx=horn?.x??w*.42,hy=horn?.y??h*.46,shore=paintedFraming(scroll,unit,top,w,h).shore;
     frame.set([shore,hx/w,hy/h,wave]);stage.camera.set([scroll,unit,top,1]);stage.weather.set([time,day,wave,focus]);
     const shade=night*(1-.5*focus),rgb=[1-.51*shade,1-.38*shade,1-.18*shade];
     const tint=(Math.round(rgb[0]*255)<<16)|(Math.round(rgb[1]*255)<<8)|Math.round(rgb[2]*255);
     grade?.(.09+shade*.63);
     trail.draw(scroll,top,unit,w,h,rgb,focus);
     // A distant tree comes into view on the approach and fills the last clearing.
     const arrival=smooth((day-.70)/.30);
     oak.height=Math.min(h*(.41+.30*arrival),w*(.78+.36*arrival));oak.width=oak.height*oak.texture.width/oak.texture.height;
     oak.position.set(w*(.76+(1-arrival)*.36),h*(shore+.095));oak.tint=tint;
     oak.alpha=(.56+.44*arrival)*(1-.83*focus);
     const perch={x:oak.x-oak.width*.13,y:oak.y-oak.height*.293,size:oak.height*.072,visibility:arrival};
     oakLight.position.set(perch.x,perch.y-perch.size*.4);oakLight.scale.set((.38+.99*wave)/unit);
     oakLight.alpha=(.24*night+.71*wave)*arrival*(1-focus);
     wildlife.draw({time,dt,motionDt,hero,scroll,unit,top,w,h,focus,tint,perch});
     const travel=scroll/(2100+Math.max(0,scroll));
     for(const [i,s] of foreground.entries()){
       s.width=Math.min(w*.32,h*.62);s.height=s.width*s.texture.height/s.texture.width;
       s.position.set(i?w+w*.08*travel:-w*.08*travel,h+4);s.tint=tint;s.alpha=1-.79*focus;
     }
     // Passing underneath the bough closes the composition as daylight recedes.
     const canopy=smooth((day-.18)/.68);
     bough.width=Math.min(w*.42,h*.58);bough.height=bough.width*bough.texture.height/bough.texture.width;
     bough.position.set(-bough.width*(.95-.68*canopy),-bough.height*(.60-.19*canopy));
     bough.alpha=(1-.90*focus);bough.tint=tint;
     for(const [i,m] of swarm.entries()){
       const z=.22+(i%7)*.10,a=i*2.399+time*(.54+z*.27);
       const x=wrap(i*.618034+time*.005*z-scroll*z/(w*unit*1.5))*(w+30)-15;
       const y=h*(.20+wrap(i*.4142)*.61)+Math.sin(a)*11/unit;
       // A wake passes from the hollow through successive groups of fireflies.
       const age=1-wave,delay=(i%11)*.047;
       const burst=wave>0?smooth((age-delay+.12)/.19)*(1-smooth((age-delay-.11)/.39)):0;
       const source=i%3===0?{x:hx,y:hy}:perch;
       const gather=burst*(source===perch?arrival:1);
       m.position.set(x+(source.x+Math.cos(a)*w*(.04+age*.24)-x)*gather,
         y+(source.y-Math.sin(age*2.2)*h*.21+Math.sin(a)*h*.06-y)*gather);
       m.scale.set((.045+z*.11+night*.085+burst*.13)/unit);
       m.alpha=(.11+.69*night+.55*burst)*(.43+.57*Math.sin(a+i)**2)*(1-focus);
     }
     hornLamp.position.set(hx,hy);hornLamp.scale.set((1+night*1.55)/unit);hornLamp.alpha=night*.55*(1-focus);
     stage.render(w,h);
   }
   draw({});
   return {draw,herd:wildlife.herd,road:'gpu',ownsArrivalLight:true,
     dressFork(parts){dress(parts);parts.paths.setAttribute('opacity','0');parts.deco.setAttribute('display','none');},
     lightCast(...args){grade=lightCast(...args);},cheer(){signal(false);},
     destroy(){if(destroyed)return;destroyed=true;stage.destroy();trail.destroy();}};
 }catch(error){stage.destroy();trail?.destroy();throw error;}
}

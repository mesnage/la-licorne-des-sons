import {roomDepth as D,floorY,projectedX} from './layout.js';
import {woodenRailway} from './train.js';
import {createPaintedStage} from '../pixi-stage.js';
import {paintedFraming} from '../pixi-worlds/camera.js';
import {createTrail} from '../pixi-kingdom/trail.js';
import {room,ribbon} from './paint.js';
import {friends,cast,route} from './friends.js';
import {furnishings,feltMobile} from './nursery.js';
const clamp=x=>Math.max(0,Math.min(1,x)),wrap=x=>x-Math.floor(x);
const smooth=x=>{const n=clamp(x);return n*n*(3-2*n);};

export async function createPlush(view,reduced,{dress,lightCast}){
 const frame=new Float32Array(4),names=['nursery','shelf','tent','chest','basket','horse','books',...cast.map(a=>a[0]),'sleeping','picture','engine','wagon','coach'];
 const stage=await createPaintedStage(view,names.map(n=>'assets/pixi-plush/'+n+'.webp'),room,{uRoom:{value:frame,type:'vec4<f32>'}});
 let trail;
 try{
   const pictures=Array.from({length:3},()=>stage.sprite(stage.textures[12],.5,.5));
   const furniture=stage.textures.slice(0,6),back=furnishings(stage,furniture,false);
   const canopy=stage.sprite(furniture[1],.5,1);
   const glow=stage.brush(64,64,c=>{
     const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fffae5');g.addColorStop(.12,'#fff2bfed');
     g.addColorStop(.45,'#ffd18261');g.addColorStop(1,'#ffbd6500');c.fillStyle=g;c.fillRect(0,0,64,64);
   });
   const lamplights=Array.from({length:6},()=>stage.sprite(glow,.5,.5));
   const train=woodenRailway(stage,stage.textures.slice(13,16));
   trail=createTrail(stage,route,ribbon);
   let time=0,flash=0,focus=0,grade,last='',destroyed=false;
   const signal=()=>{flash=1;};
   const toys=friends(stage,stage.textures.slice(6,11),stage.textures[11],reduced,signal);
   const front=furnishings(stage,furniture,true),mobile=feltMobile(stage);
   const lint=Array.from({length:reduced?0:24},()=>stage.sprite(glow,.5,.5));
   const lamp=stage.sprite(glow,.5,.5);
   function draw({dt=0,scroll=0,unit=1,top=0,hero={x:320,moving:false},horn,question=false}){
     if(destroyed)return;
     const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight),motionDt=dt;
     if(reduced){const pose=[w,h,scroll,unit,top,hero.x,question,flash].join('/');if(last===pose&&!flash)return;last=pose;dt=0;}
     time+=dt;flash=Math.max(0,flash-motionDt*.37);
     focus=dt?focus+(Number(question)-focus)*(1-Math.exp(-dt*6)):Number(question);
     const stops=Math.max(0,(hero.x-320)/640);
     const day=stops>0&&stops%10<.00001?1:(stops%10)/10,night=smooth((day-.55)/.45);
     const hx=horn?.x??w*.42,hy=horn?.y??h*.46,shore=paintedFraming(scroll,unit,top,w,h).shore-.085;
     frame.set([shore,hx/w,hy/h,flash]);stage.camera.set([scroll,unit,top,1]);stage.weather.set([time,day,flash,focus]);
     const shade=night*(1-.48*focus),rgb=[1-.46*shade,1-.42*shade,1-.18*shade];
     const tint=(Math.round(rgb[0]*255)<<16)|(Math.round(rgb[1]*255)<<8)|Math.round(rgb[2]*255);
     grade?.(.075+.63*shade);trail.draw(scroll,top,unit,w,h,rgb,focus);
     const scene={scroll,unit,w,h,shore,focus,tint,time,night,flash};
     // Frames share the window wall's projection and pass behind the furniture.
     const wallCenter=(scroll+w*unit*.5)*D.wall,repeat=Math.floor(wallCenter/1420);
     for(const [i,p] of pictures.entries()){
       p.height=h*.158;p.width=p.height*p.texture.width/p.texture.height;
       p.position.set(w*.5+((repeat+i-1)*1420+370-wallCenter)/unit,h*.17);
       p.tint=tint;p.alpha=.98;
     }
     back(scene);train(scene);
     const end=320+6400*Math.max(1,Math.ceil(stops/10));
     canopy.height=Math.min(h*.50,w*.70);canopy.width=canopy.height*canopy.texture.width/canopy.texture.height;
     const tentLine=.075,tentDepth=D.wall+(D.rail-D.wall)*smooth((tentLine-D.wallLine)/(D.railLine-D.wallLine));
     canopy.position.set(projectedX(end*tentDepth+w*unit*.29,tentDepth,scroll,unit,w),floorY(shore,h,tentLine));
     canopy.tint=tint;canopy.alpha=1-focus;
     for(const [i,s] of lamplights.entries()){
       const v=i/5,level=i%3,x=(i<3?-1:1)*[.198,.138,.119][level];
       s.position.set(canopy.x+canopy.width*x,canopy.y-canopy.height*(.346+level*.097));
       const pulse=Math.max(0,1-Math.abs((1-flash)*1.6-v)*4.)*Number(flash>0);
       s.width=s.height=Math.min(w*.09,h*.10)*(.38+.55*pulse);
       s.alpha=(night*.72+pulse*.54)*(1-focus);
     }
     toys.draw({time,dt,motionDt,hero,scroll,unit,top,w,h,focus,tint,tent:{x:canopy.x+.13*canopy.width,y:canopy.y+4/unit,arrival:day}});
     front(scene);mobile(scene);
     for(const [i,s] of lint.entries()){
       const z=.24+(i%6)*.11,a=time*.58+i*2.39;
       s.position.set(w*wrap(i*.618+time*.009*z-scroll*z/(w*unit)),h*(.18+wrap(i*.413)*.57)+Math.sin(a)*8/unit);
       s.scale.set((.039+.059*z)/unit);s.alpha=(.20+.14*Math.sin(a))*(1-focus);
     }
     lamp.position.set(hx,hy);lamp.scale.set((.9+night*1.55)/unit);lamp.alpha=night*.55*(1-focus);
     stage.render(w,h);
   }
   draw({});
   return {draw,herd:toys.herd,road:'gpu',ownsArrivalLight:true,
     dressFork(parts){dress(parts);parts.paths.setAttribute('opacity','0');parts.deco.setAttribute('display','none');},
     lightCast(...args){grade=lightCast(...args);},cheer:signal,
     destroy(){if(destroyed)return;destroyed=true;stage.destroy();trail.destroy();}};
 }catch(error){stage.destroy();trail?.destroy();throw error;}
}

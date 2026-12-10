import {createPaintedStage} from '../pixi-stage.js';
import {paintedFraming} from '../pixi-worlds/camera.js';
import {sky,lunarTrail} from './sky.js';
import {createTrail} from '../pixi-kingdom/trail.js';
import {createColony,residents,moonRoute} from './life.js';

const art='assets/pixi-moon/',wrap=x=>x-Math.floor(x);
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const u=clamp(x);return u*u*(3-2*u);};

export async function createMoon(view,reduced,{dress,lightCast}){
 const frame=new Float32Array(4);
 const urls=['basin',...residents.map(([name])=>name),'prism','blooms','asleep'].map(name=>art+name+'.webp');
 const stage=await createPaintedStage(view,urls,sky,{uMoon:{value:frame,type:'vec4<f32>'}});
 let trail;
 try{
   trail=createTrail(stage,moonRoute,lunarTrail);
   const court=createColony(stage,stage.textures.slice(0,5),reduced,stage.textures[7],()=>{flash=1;});
   const plants=stage.textures.slice(5,7).map((tex,i)=>stage.sprite(tex,i===1?1:0,1));
   const light=stage.brush(64,64,c=>{
     const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fffbd9');g.addColorStop(.14,'#fff3b6db');
     g.addColorStop(.40,'#ffec933a');g.addColorStop(1,'#ffdc8800');c.fillStyle=g;c.fillRect(0,0,64,64);
   });
   const motes=Array.from({length:reduced?0:38},()=>stage.sprite(light,.5,.5));
   const drawing=stage.brush(260,145,c=>{
     const points=[[16,90],[49,85],[79,52],[121,44],[150,53],[144,13],[167,46],[185,5],[179,55],[218,69],[193,84],[161,89],[145,111],[171,124],[125,127],[96,110],[55,119],[28,114],[49,85]];
     c.shadowColor='#addfff';c.shadowBlur=6;c.lineWidth=1.2;c.strokeStyle='#cbe9ffb5';c.beginPath();
     points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
     for(const [x,y] of points){c.beginPath();c.arc(x,y,2,0,Math.PI*2);c.fillStyle='#ffefbf';c.fill();}
   });
   const constellation=stage.sprite(drawing,.5,.5);
   const hornLamp=stage.sprite(light,.5,.5);
   let time=0,focus=0,grade,flash=0,last='',destroyed=false;
   function draw({dt=0,scroll=0,unit=1,top=0,question=false,horn,hero={x:320,moving:false}}){
     if(destroyed)return;
     const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);
     const responseDt=dt;
     if(reduced){
       const pose=[w,h,scroll,unit,top,question,hero.x,flash].join('/');
       if(last===pose&&!court.reacting&&!flash)return;last=pose;dt=0;
     }
     time+=dt;flash=Math.max(0,flash-responseDt*.46);
     focus=dt?focus+(Number(question)-focus)*(1-Math.exp(-dt*5.2)):Number(question);
     const stops=Math.max(0,(hero.x-320)/640);
     const day=stops>0&&stops%10<.00001?1:(stops%10)/10;
     const night=smooth((day-.57)/.41),rose=Math.exp(-((day-.64)**2)*36);
     const shade=night*(1-focus*.44);
     const rgb=[1-.54*shade,1-.42*shade-.10*rose,1-.21*shade-.08*rose];
     const tint=(Math.round(rgb[0]*255)<<16)+(Math.round(rgb[1]*255)<<8)+Math.round(rgb[2]*255);
     const hx=horn?.x??w*.42,hy=horn?.y??h*.48,shore=paintedFraming(scroll,unit,top,w,h).shore;
     frame.set([shore,hx/w,hy/h,flash]);stage.camera.set([scroll,unit,top,1]);stage.weather.set([time,day,flash,focus]);
     grade?.(.09+.65*shade+.14*rose);
     trail.draw(scroll,top,unit,w,h,rgb,focus);
     court.draw({time,dt,responseDt,hero,scroll,unit,top,w,h,focus,tint,night,hx,hy});
     const travel=scroll/(2100+Math.max(0,scroll));
     for(const [i,s] of plants.entries()){
       s.width=Math.min(w*.26,h*.40);
       s.height=s.width*s.texture.height/s.texture.width;
       s.position.set(i===1?w+w*.14*travel:-w*.13*travel,h+9/unit);
       s.tint=tint;s.alpha=1-.74*focus;
     }
     for(const [i,m] of motes.entries()){
       const z=.2+(i%7)*.11,a=time*(.51+z*.31)+i*2.39;
       let x=wrap(i*.618+time*.009*z-scroll*z/(unit*(w+60)))*(w+60)-30;
       let y=h*(.28+wrap(i*.415)*.61)+Math.sin(a)*16/unit;
       const pull=i<6?night*(hero.moving?.25:.70)*(1-focus):0;
       x+=(hx+Math.cos(a)*49/unit-x)*pull;y+=(hy+Math.sin(a*1.1)*28/unit-y)*pull;
       m.position.set(x,y);m.scale.set((.049+z*(.09+.18*night)+flash*.08)/unit);
       m.alpha=(.18+.79*night+.19*flash)*(.33+.67*Math.sin(a*1.6)**2)*(1-.82*focus);
     }
     constellation.width=Math.min(w*.24,h*.40);constellation.height=constellation.width*145/260;
     constellation.position.set(w*.77,h*.112);constellation.alpha=(night*.27+flash*.72)*(1-focus);
     hornLamp.position.set(hx,hy);hornLamp.scale.set((1.1+night*1.5)/unit);
     hornLamp.alpha=(night*.74+flash*.29)*(1-focus);
     stage.render(w,h);
   }
   draw({});
   return {draw,ownsArrivalLight:true,road:'gpu',herd:court.herd,dressFork(parts){dress(parts);parts.deco.setAttribute('display','none');parts.paths.setAttribute('opacity','0');},
     lightCast(...args){grade=lightCast(...args);},cheer(){flash=1;},
     destroy(){if(destroyed)return;destroyed=true;stage.destroy();trail.destroy();}};
 }catch(error){stage.destroy();trail?.destroy();throw error;}
}

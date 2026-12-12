import {createPaintedStage} from '../pixi-stage.js';
import {paintedFraming} from '../pixi-worlds/camera.js';
import {wishes} from './wishes.js';
import {sky} from './realm-sky.js';
import {createTrail} from './trail.js';
import {createCourt,residents} from './court.js';

const art='assets/pixi-kingdom/',wrap=x=>x-Math.floor(x);
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const u=clamp(x);return u*u*(3-2*u);};

function jewel(el,g,i){
 const d='M-53 -14V-73L-30 -95H30L53 -73V-14L38 0H-38Z';
 el('path',{class:'body',d,fill:['#faabbe','#7ecfc5','#bd9be2'][i],stroke:'#885878','stroke-width':3},g);
 el('path',{d:'M-53 -73L-30 -95H30L53 -73L35 -64H-35Z',fill:'#ffffff96'},g);
 el('path',{d:'M-46 -18V-68L-26 -84H26L46 -68V-18L34 -7H-34Z',fill:'#fff8e9',stroke:'#c89b56','stroke-width':2},g);
 el('path',{class:'ring',d,fill:'none',stroke:'#bc3d74','stroke-width':5,opacity:0},g);
}

export async function createRealm(view,reduced,{dress,lightCast,paintWing,paintVerge,preview}){
 const frame=new Float32Array(4);
 const urls=['kingdom-planes',...residents.map(([name])=>name),'digitalis','peonies','cherry','foal-asleep'].map(name=>art+name+'.webp');
 const stage=await createPaintedStage(view,urls,sky,{uRealm:{value:frame,type:'vec4<f32>'}});
 let trail;
 try{
   trail=createTrail(stage);
   const court=createCourt(stage,stage.textures.slice(0,6),reduced,stage.textures[9],preview);
   const plants=stage.textures.slice(6,9).map((tex,i)=>stage.sprite(tex,i===1?1:0,i===2?0:1));
   const light=stage.brush(64,64,c=>{
     const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fffbd9');g.addColorStop(.14,'#fff3b6db');
     g.addColorStop(.40,'#ffec933a');g.addColorStop(1,'#ffdc8800');c.fillStyle=g;c.fillRect(0,0,64,64);
   });
   const garden=wishes(stage,light,paintVerge,reduced);
   const poke=court.herd.poke;
   court.herd.poke=(x,y,pad)=>garden.poke(x,y)??poke(x,y,pad);
   const motes=Array.from({length:reduced?0:38},()=>stage.sprite(light,.5,.5));
   const wing=stage.brush(56,44,paintWing);
   const butterflies=Array.from({length:reduced?0:3},()=>[stage.sprite(wing,.06,.65),stage.sprite(wing,.06,.65)]);
   const hornLamp=stage.sprite(light,.5,.5);
   let perchEase=0,time=0,focus=0,grade,flash=0,last='',destroyed=false;
   function draw({dt=0,scroll=0,unit=1,top=0,question=false,horn,hero={x:320,moving:false}}){
     if(destroyed)return;
     const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);
     const responseDt=dt;
     if(reduced){
       const pose=[w,h,scroll,unit,top,question,hero.x,flash].join('/');
       if(last===pose&&!court.reacting)return;last=pose;dt=0;
     }
     time+=dt;flash=Math.max(0,flash-dt*.72);
     focus=dt?focus+(Number(question)-focus)*(1-Math.exp(-dt*5.2)):Number(question);
     const stops=Math.max(0,(hero.x-320)/640);
     const day=preview?clamp(stops/6.4):stops>0&&stops%10<.00001?1:(stops%10)/10;
     const night=smooth((day-.57)/.41),rose=Math.exp(-((day-.64)**2)*36);
     const shade=night*(1-focus*.32);
     const rgb=[1-.54*shade,1-.42*shade-.10*rose,1-.21*shade-.08*rose];
     const tint=(Math.round(rgb[0]*255)<<16)+(Math.round(rgb[1]*255)<<8)+Math.round(rgb[2]*255);
     const hx=horn?.x??w*.42,hy=horn?.y??h*.48,shore=paintedFraming(scroll,unit,top,w,h).shore;
     frame.set([shore,hx/w,hy/h,flash]);stage.camera.set([scroll,unit,top,1]);stage.weather.set([time,day,flash,focus]);
     grade?.(.09+.65*shade+.14*rose);
     trail.draw(scroll,top,unit,w,h,rgb,focus);
     court.draw({time,dt,responseDt,hero,scroll,unit,top,w,h,focus,tint,night});
     garden.draw({time,dt,scroll,unit,top,w,h,focus,tint,night,hx,hy,flash});
     const travel=scroll/(2100+Math.max(0,scroll));
     for(const [i,s] of plants.entries()){
       s.width=Math.min(w*(i===2?.35:.26),h*(i===2?.56:.41));
       s.height=s.width*s.texture.height/s.texture.width;
       s.position.set(i===1?w+w*.14*travel:-w*.13*travel,i===2?-2:h+9/unit);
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
     perchEase+=(Number(!hero.moving)-perchEase)*(1-Math.exp(-dt*3));
     for(const [i,pair] of butterflies.entries()){
       const a=time*(.91+i*.17)+i*2.4,perch=i===0?.7*perchEase:0;
       const x=(w*(.27+i*.21)+Math.sin(a)*34/unit)*(1-perch)+(hx+26*Math.cos(a)/unit)*perch;
       const y=(h*(.36+i*.05)+Math.cos(a*1.4)*14/unit)*(1-perch)+(hy-18/unit)*perch;
       for(const [j,s] of pair.entries()){
         s.position.set(x,y);s.scale.set((j?1:-1)*(.05+.18*Math.abs(Math.sin(time*6+i)))/unit,.23/unit);
         s.rotation=Math.sin(a)*.23;s.alpha=(1-night)*(1-focus);
       }
     }
     hornLamp.position.set(hx,hy);hornLamp.scale.set((1.1+night*1.5)/unit);
     hornLamp.alpha=(night*.74+flash*.29)*(1-focus);
     stage.render(w,h);
   }
   draw({});
   return {draw,paintBlock:preview?jewel:null,road:'gpu',herd:court.herd,dressFork(parts){dress(parts);parts.deco.setAttribute('display','none');parts.paths.setAttribute('opacity','0');},
     lightCast(...args){grade=lightCast(...args);},cheer(){if(!reduced)flash=1;},
     destroy(){if(destroyed)return;destroyed=true;stage.destroy();trail.destroy();}};
 }catch(error){stage.destroy();trail?.destroy();throw error;}
}

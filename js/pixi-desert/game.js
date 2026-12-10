import {createPaintedStage} from '../pixi-stage.js';
import {paintedFraming} from '../pixi-worlds/camera.js';
import {createTrail} from '../pixi-kingdom/trail.js';
import {desert,trailMaterial} from './paint.js';
import {createScenery} from './scenery.js';
import {cast,createCaravan,route} from './caravan.js';

const clamp=x=>Math.max(0,Math.min(1,x)),wrap=x=>x-Math.floor(x);
const smooth=x=>{const n=clamp(x);return n*n*(3-2*n);};

export async function createDesert(view,reduced,{dress,lightCast}){
 const frame=new Float32Array(4),water=new Float32Array(4);
 const urls=['erg',...cast.map(a=>a[0]),'listening','buds','flowers','saguaro','hoodoo','grass','rosette'].map(n=>'assets/pixi-desert/'+n+'.webp');
 const stage=await createPaintedStage(view,urls,desert,{uDune:{value:frame,type:'vec4<f32>'},uOasis:{value:water,type:'vec4<f32>'}});
 let trail;
 try{
   const dustPaint=stage.brush(72,40,c=>{
     c.scale(1,.55);const g=c.createRadialGradient(36,36,1,36,36,35);
     g.addColorStop(0,'#ffe0aeab');g.addColorStop(.4,'#f3c28a70');g.addColorStop(1,'#dbad7b00');
     c.fillStyle=g;c.fillRect(0,0,72,74);
   });
   const column=Array.from({length:reduced?0:34},()=>stage.sprite(dustPaint,.5,.5));
   const foothills=createScenery(stage,stage.textures.slice(8),false);
   trail=createTrail(stage,route,trailMaterial);
   const plant=stage.textures.slice(6,8).map(tex=>stage.sprite(tex,.5,1));
   const halo=stage.brush(64,64,c=>{
     const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fffada');g.addColorStop(.14,'#ffeeb9d9');g.addColorStop(.46,'#ffde9552');g.addColorStop(1,'#ffda8000');
     c.fillStyle=g;c.fillRect(0,0,64,64);
   });
   const grain=stage.brush(24,12,c=>{c.fillStyle='#ffde9e';c.beginPath();c.ellipse(12,6,9,2.1,-.12,0,Math.PI*2);c.fill();});
   let time=0,ring=0,focus=0,grade,last='',destroyed=false;
   const signal=()=>{ring=1;};
   const caravan=createCaravan(stage,stage.textures.slice(0,5),stage.textures[5],reduced,signal);
   const verge=createScenery(stage,stage.textures.slice(8),true);
   const gust=Array.from({length:reduced?0:48},()=>stage.sprite(grain,.5,.5));
   const wing=stage.brush(32,20,c=>{
     c.fillStyle='#bc9462';c.beginPath();c.moveTo(1,16);c.quadraticCurveTo(10,0,30,3);
     c.quadraticCurveTo(25,15,1,16);c.fill();
     c.strokeStyle='#ffedbd';c.lineWidth=2;c.beginPath();c.moveTo(8,12);c.lineTo(22,5);c.stroke();
   });
   const moths=Array.from({length:reduced?0:4},()=>[stage.sprite(wing,.06,.80),stage.sprite(wing,.06,.80)]);
   const lamp=stage.sprite(halo,.5,.5);
   function draw({dt=0,scroll=0,unit=1,top=0,hero={x:320,moving:false},horn,question=false}){
     if(destroyed)return;
     const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight),motionDt=dt;
     if(reduced){const pose=[w,h,scroll,unit,top,hero.x,question,ring].join('/');if(last===pose&&!ring)return;last=pose;dt=0;}
     time+=dt;ring=Math.max(0,ring-motionDt*.42);
     focus=dt?focus+(Number(question)-focus)*(1-Math.exp(-dt*6)):Number(question);
     const stops=Math.max(0,(hero.x-320)/640);
     const day=stops>0&&stops%10<.00001?1:(stops%10)/10,night=smooth((day-.57)/.43);
     const hx=horn?.x??w*.42,hy=horn?.y??h*.46,shore=paintedFraming(scroll,unit,top,w,h).shore;
     const arrival=smooth((day-.65)/.35);
     const oasisStation=320+6400*Math.max(1,Math.ceil(stops/10));
     const pond={x:w*.75+(oasisStation-scroll-w*unit*.5)*.62/unit,y:h*(shore+.048),rx:Math.min(w*.23,h*.39),ry:h*.041,arrival};
     water.set([pond.x/w,pond.y/h,pond.rx/w,pond.ry/h]);
     frame.set([shore,hx/w,hy/h,ring]);stage.camera.set([scroll,unit,top,1]);stage.weather.set([time,day,ring,focus]);
     const shade=night*(1-.5*focus),rgb=[1-.51*shade,1-.42*shade,1-.18*shade];
     const tint=(Math.round(rgb[0]*255)<<16)|(Math.round(rgb[1]*255)<<8)|Math.round(rgb[2]*255);
     grade?.(.09+shade*.66);trail.draw(scroll,top,unit,w,h,rgb,focus);
     const bloom=smooth((day-.81)/.18);
     for(const [i,s] of plant.entries()){
       s.height=Math.min(h*.29,w*.38);s.width=s.height*s.texture.width/s.texture.height;
       s.position.set(pond.x+.64*pond.rx,pond.y-.42*pond.ry);
       s.tint=i?((Math.round(255-62*shade)<<16)|(Math.round(255-77*shade)<<8)|Math.round(255-37*shade)):tint;
       s.alpha=(i?bloom:1-bloom)*(1-focus);
     }
     caravan.draw({time,dt,motionDt,hero,scroll,unit,top,w,h,focus,tint,pond});
     // Sunlit dust lifts from one point on the lee side of the near ridge.
     const eddy=wrap(time/16+.21),strength=Math.sin(eddy*Math.PI)**2*(1-night)*(1-focus);
     const origin=wrap(.28+time*.012-scroll*.00030)*(w+160)-80;
     for(const [i,puff] of column.entries()){
       const rise=wrap(i*.618034+time*.25),angle=i*2.39+time*(4.1-1.6*rise);
       const radius=(3+16*rise)/unit;
       puff.position.set(origin+(27*rise*rise)/unit+Math.cos(angle)*radius,h*(shore+.039)-rise*64/unit+Math.sin(angle)*3/unit);
       puff.scale.set((.14+rise*.44)/unit,(.17+rise*.29)/unit);
       puff.alpha=strength*Math.sin(Math.PI*rise)*(.45+.20*Math.sin(angle));
     }
     const scenery={w,h,unit,scroll,shore,tint,focus,time};
     foothills(scenery);verge(scenery);
     for(const [i,m] of gust.entries()){
       const z=.23+(i%6)*.12,lane=i%5,sweep=time*(.072+.035*z)+lane*.213;
       const x=wrap(i*.618+sweep-scroll*.16/(w*unit))*(w+32)-16;
       const wind=.5+.5*Math.sin(sweep*7.+lane*2.1);
       const y=h*(.41+lane*.084+wrap(i*.414)*.055)-wind*9/unit;
       m.position.set(x,y);m.scale.set((.095+.22*z)*(.70+wind)/unit,(.11+.13*z)/unit);
       m.alpha=wind*wind*(.52-.36*night)*(1-focus);
     }
     for(const [i,pair] of moths.entries()){
       const orbit=time*(1.15+.09*i)+i*2.23,cactus=plant[1];
       const reach=.17+.26*ring;
       const mx=cactus.x+cactus.width*reach*Math.cos(orbit);
       const my=cactus.y-cactus.height*(.80+.13*Math.sin(orbit*1.38));
       for(const [side,s] of pair.entries()){
         s.position.set(mx,my);s.scale.set((side?1:-1)*(.06+.15*Math.abs(Math.sin(time*8+i)))/unit,.18/unit);
         s.rotation=Math.sin(orbit)*.27;s.alpha=bloom*(1-focus);
       }
     }
     lamp.position.set(hx,hy);lamp.scale.set((1+night*1.6)/unit);lamp.alpha=night*.57*(1-focus);
     stage.render(w,h);
   }
   draw({});
   return {draw,herd:caravan.herd,road:'gpu',ownsArrivalLight:true,
     dressFork(parts){dress(parts);parts.paths.setAttribute('opacity','0');parts.deco.setAttribute('display','none');},
     lightCast(...args){grade=lightCast(...args);},cheer:signal,
     destroy(){if(destroyed)return;destroyed=true;stage.destroy();trail.destroy();}};
 }catch(error){stage.destroy();trail?.destroy();throw error;}
}

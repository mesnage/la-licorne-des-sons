import { createPaintedStage } from '../pixi-stage.js';
import { iceArt, createIceSea } from '../pixi-worlds/ice-sea.js';
import { animals, createColony } from './wildlife.js';
import { polarSky } from './sky.js';

const art='assets/pixi-polar/';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const u=clamp(x);return u*u*(3-2*u);};
const tintOf=(r,g,b)=>(Math.round(255*r)<<16)+(Math.round(255*g)<<8)+Math.round(255*b);

export async function createPolarWorld(view,reduced,{lightCast,dress}){
  const light=new Float32Array(4);
  const files=[art+'strait.webp',...iceArt.slice(0,3),...['shelf-0','shelf-1','shelf-2'].map(n=>art+n+'.webp'),...animals.map(([name])=>art+name+'.webp'),
    art+'shore-left.webp',art+'shore-right.webp'];
  const stage=await createPaintedStage(view,files,polarSky,{uPolar:{value:light,type:'vec4<f32>'}});
  try{
    const ice=createIceSea(stage,true);
    const brash=Array.from({length:16},(_,i)=>stage.sprite(stage.textures[3+i%3],.5,.46));
    const colony=createColony(stage,stage.textures.slice(6,12),ice,reduced);
    const banks=stage.textures.slice(12).map((tex,i)=>stage.sprite(tex,i,1));
    const glow=stage.brush(72,72,c=>{
      const g=c.createRadialGradient(36,36,0,36,36,35);
      g.addColorStop(0,'#fffae8');g.addColorStop(.21,'#ffe7bfba');g.addColorStop(1,'#ffd9a400');
      c.fillStyle=g;c.fillRect(0,0,72,72);
    });
    const dust=Array.from({length:reduced?0:26},()=>stage.sprite(glow,.5,.5));
    const lamp=stage.sprite(glow,.5,.5);
    let time=0,focus=0,grade,lastPose='',flash=0;
    function draw({dt=0,scroll=0,unit=1,top=0,progress=0,question=false,horn,hero={x:320,moving:false}}){
      const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);
      if(reduced){
        dt=0;
        const key=[w,h,scroll,unit,top,progress,question,hero.x,flash].join('/');
        if(key===lastPose)return;lastPose=key;
      }
      time+=dt;flash=Math.max(0,flash-dt*.72);
      focus=dt?focus+(Number(question)-focus)*(1-Math.exp(-dt*5)):Number(question);
      // A stop belongs to the day just completed until the next crossing starts.
      const stops=Math.max(0,(hero.x-320)/640);
      const day=stops>0&&stops%10<.00001?1:(stops%10)/10;
      const night=smooth((day-.57)/.41), dusk=Math.sin(Math.PI*smooth((day-.38)/.58));
      const shade=night*(1-focus*.28);
      const tint=tintOf(1-.48*shade,1-.34*shade-.10*dusk,1-.12*shade-.12*dusk);
      const shore=Math.min(.38,Math.max(.24,(315-top)/(unit*h)*.69));
      const hx=horn?.x??w*.42,hy=horn?.y??h*.47;
      light.set([shore,hx/w,hy/h,flash]);
      stage.weather.set([time,day,flash,focus]);stage.camera.set([scroll,unit,top,1]);
      grade?.(.09+.65*shade+.13*dusk);
      ice.draw(time,scroll,unit,w,h,shore/.56,focus,top,tint);
      // Small pans mark the distance between the calving front and the crossing.
      // Keep them in the seaward band so the traversable shelves stay legible.
      for(const [i,s] of brash.entries()){
        const depth=((i*.414)%1),z=.08+depth*.7;
        const across=i*.618+time*.003*z-scroll/(w*unit)*(.12+.28*z);
        const y=shore*h+z*((ice.y(hero.x)-top)/unit-shore*h)*.68;
        s.position.set((across-Math.floor(across))*(w+100)-50,y+2*z*Math.sin(time*.7+i));
        s.width=(13+68*z)/unit;s.height=s.width*(.13+.05*(i%3));
        s.rotation=.032*Math.sin(i+time*.20);s.alpha=(.30+.55*z)*(1-focus*.66);s.tint=tint;
      }
      colony.draw({time,dt,hero,scroll,unit,top,w,h,focus,tint,night});
      for(const [i,s] of banks.entries()){
        const travel=scroll/(2100+Math.max(0,scroll));
        s.width=Math.min(w*.32,h*.47)*(i?.92:1);
        s.height=s.width*s.texture.height/s.texture.width;
        s.position.set(i?w+w*.17*travel:-w*.18*travel,h+12/unit);
        s.alpha=1-.70*focus;s.tint=tint;
      }
      for(const [i,s] of dust.entries()){
        const z=.2+(i%7)/8;
        const pos=i*.618+time*.014*z-scroll*z/(unit*w)*.12;
        s.position.set((pos-Math.floor(pos))*w,(.16+.72*((i*.414+time*.018*z)%1))*h);
        s.scale.set((.043+.084*z)/unit);s.alpha=(.32+.34*Math.sin(i+time*.8)**2)*(1-.72*focus);
        s.tint=night>.5?0x9fe5ec:0xfff8e6;
      }
      lamp.position.set(hx,hy);lamp.scale.set((1.5+night*1.1)/unit);
      lamp.alpha=(night*.69+flash*.24)*(1-focus);
      stage.render(w,h);
    }
    draw({});
    return {draw,ice,herd:colony.herd,road:'gpu',destroy:stage.destroy,
      lightCast(...args){grade=lightCast(...args);},dressFork:dress,cheer(){if(!reduced)flash=1;}};
  }catch(error){stage.destroy();throw error;}
}

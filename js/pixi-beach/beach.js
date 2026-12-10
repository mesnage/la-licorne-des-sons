import { createPaintedStage } from '../pixi-stage.js';
import { lightCast } from '../pixi-jungle/cast.js';
import { createRoute } from '../meadow/route.js';
import { paintedGround } from '../pixi-worlds/route.js';
import { reefs } from './reefs.js';
import { shoreBase } from './tide.js';
import { shoreHooves } from './hooves.js';
import { surf } from './surf.js';

function paintWing(c) {
  c.beginPath();c.moveTo(3,29);c.quadraticCurveTo(32,5,73,4);
  c.quadraticCurveTo(58,12,52,20);c.quadraticCurveTo(27,30,3,33);
  c.closePath();c.fillStyle='#fff0d9';c.fill();
  c.beginPath();c.moveTo(48,9);c.quadraticCurveTo(61,5,73,4);
  c.quadraticCurveTo(58,14,53,19);c.lineTo(59,10);c.lineTo(51,15);
  c.fillStyle='#54646c';c.fill();
}

function paintShell(c) {
  const rim=c.createLinearGradient(10,9,47,45);
  rim.addColorStop(0,'#fff2d6');rim.addColorStop(.52,'#e8a980');rim.addColorStop(1,'#b97668');
  c.beginPath();c.moveTo(32,45);c.bezierCurveTo(20,40,5,26,6,16);
  c.bezierCurveTo(12,5,47,1,57,14);c.bezierCurveTo(61,24,46,41,32,45);
  c.fillStyle=rim;c.fill();
  c.save();c.clip();c.lineWidth=1.5;
  for(let i=0;i<9;i++){
    const x=5+i*7;
    c.beginPath();c.moveTo(32,43);c.quadraticCurveTo(x+(32-x)*.35,27,x,8+Math.abs(i-4)*2);
    c.strokeStyle=i%2?'#ffebcc':'#b9766888';c.stroke();
  }
  c.restore();
}

const wrap=(x,w)=>((x%w)+w)%w;
const approach=(a,b,dt,rate)=>dt?a+(b-a)*(1-Math.exp(-dt*rate)):b;

export async function createBeach(view,reduced) {
  const route=createRoute('beach',paintedGround,{total:0}), heights=new Float32Array(64);
  const ripples=new Float32Array(4*4);
  const stage=await createPaintedStage(view,['assets/pixi-beach/atlantic-bay.webp','assets/storybook/beach.webp','assets/pixi-beach/granite-reef.webp'],surf,{
    uShoreHeights:{value:heights,type:'vec4<f32>',size:16},
    uRipples:{value:ripples,type:'vec4<f32>',size:4},
    uHorizon:{value:.58,type:'f32'}
  },{maxDensity:2,maxEdge:2560,textureUniforms:['uBeach']});
  try{
    const wing=stage.brush(76,38,paintWing),shell=stage.brush(64,48,paintShell);
    const drawReefs=reefs(stage,stage.textures[1]);
    const birds=Array.from({length:6},()=>[stage.sprite(wing,.06,.75),stage.sprite(wing,.06,.75)]);
    const shells=Array.from({length:10},()=>stage.sprite(shell,.5,.75));
    let time=0,focus=0,flash=0,night=0,still='',grade,hooves;
    let lastX=NaN,lastSpan=0,doorFloor=.5;
    function draw({dt=0,scroll=0,unit=1,top=0,progress=0,question=false,hero}){
      if(stage.destroyed)return;
      const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight),span=w*unit;
      const stops=hero?Math.max(0,(hero.x-320)/640):progress*10;
      const day=stops>0&&stops%10<.00001?1:(stops%10)/10;
      const pose=[w,h,scroll,unit,top,day,question].join('/');
      if(reduced&&still===pose)return;
      still=pose;
      time+=reduced?0:dt;
      focus=approach(focus,Number(question),reduced?0:dt,9);
      flash=Math.max(0,flash-dt*.72);
      const dusk=Math.sin(Math.PI*Math.min(1,day/.94))**2;
      const u=Math.max(0,Math.min(1,(day-.72)/.255));
      night=u*u*(3-2*u);
      grade?.((.42*dusk+.90*night)*(1-.32*focus));
      if(scroll!==lastX||span!==lastSpan){
        for(let i=0;i<heights.length;i++)heights[i]=shoreBase(route.y(scroll+span*i/(heights.length-1)));
        lastX=scroll;lastSpan=span;
      }
      stage.camera.set([scroll,unit,top,doorFloor]);stage.weather.set([time,day,flash,focus]);
      drawReefs({w,h,scroll,unit,top,time,night,focus});
      const scale=Math.min(w/900,h/630,1.6);
      for(const [i,pair] of birds.entries()){
        const seed=i*2.39996,flap=time*(3+i*.2)+seed,glide=Math.sin(time*.47+seed)>.08;
        const x=wrap(w*(.23+i*.061)+time*(12+i*.65)-scroll*.075/unit,w+110)-55;
        const y=h*(.12+i*.009)+Math.sin(time*.49+seed)*9*scale;
        for(const [side,s] of pair.entries()){
          const dir=side?1:-1;s.position.set(x,y);
          s.scale.set(dir*scale*(.13+i*.014),scale*(.13+i*.014)*(glide?.76:.5+.48*Math.cos(flap)));
          s.rotation=dir*.13+Math.sin(time*.48+seed)*.24;
          s.alpha=(.68+i*.036)*(1-focus*.65)*(1-night);
        }
      }
      const pitch=Math.max(195,span/8),first=Math.floor(scroll/pitch)-1;
      for(const [i,s] of shells.entries()){
        const cell=first+i,seed=Math.sin(cell*13.39),wx=(cell+.36+seed*.23)*pitch;
        s.position.set((wx-scroll)/unit,(route.y(wx)+64+32*seed-top)/unit);
        s.scale.set((.14+.047*seed)/unit);s.rotation=seed*.75;
        s.tint=night>.54?0x8e9bb9:0xffe6c8;s.alpha=1-focus;
      }
      if(question)hooves?.(time,1,night);
      stage.render(w,h);
    }
    draw({});
    return {road:'gpu',route,ownsArrivalLight:true,draw,destroy:stage.destroy,
      dressFork({paths,deco,doors,layout}){
        paths.setAttribute('opacity','0');deco.setAttribute('display','none');
        doorFloor=Math.min(...doors.map(d=>d.y))/Math.max(1,layout.h);
        still='';
      },
      lightCast(el,svg,uni,pal){grade=lightCast(el,svg,uni,pal);hooves=shoreHooves(el,uni,route,ripples,reduced);},
      afterPose(){hooves?.(time,focus,night);},cheer(){if(!reduced)flash=1;}};
  }catch(error){stage.destroy();throw error;}
}

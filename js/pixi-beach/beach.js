import { createPaintedStage } from '../pixi-stage.js';
import { lightCast } from '../pixi-jungle/cast.js';
import { paintJungleBridge } from '../pixi-jungle/bridge.js';
import { surf } from './surf.js';

function paintDune(c) {
  const base=220, height=235;
  for(let i=0;i<36;i++){
    const seed=i*2.39996, root=base+Math.sin(seed*.42)*52;
    const dx=Math.cos(seed)*118, dy=55+82*(.5+.5*Math.sin(seed*1.13));
    c.beginPath();c.moveTo(root,height);
    c.quadraticCurveTo(root+dx*.33,height-dy*.91,root+dx,height-dy);
    c.quadraticCurveTo(root+dx*.64,height-dy*.69,root+4,height);
    c.fillStyle=['#4a5542','#697249','#92925a','#b0a86a'][i%4];
    c.fill();
  }
  for(const [x,y] of [[121,152],[159,132],[190,146],[234,117],[273,151],[300,169]]){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-3,height-43,base+(x-base)*.57,height);
    c.lineWidth=2;c.strokeStyle='#5e6847';c.stroke();
    for(let i=0;i<12;i++){
      const a=i*2.39996, r=Math.sqrt(i)*2.5;
      c.beginPath();c.ellipse(x+Math.cos(a)*r,y+Math.sin(a)*r*.58,3.5,2.4,a,0,Math.PI*2);
      c.fillStyle=['#bc6b80','#d9919e','#f2bac1'][i%3];c.fill();
    }
  }
}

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

function dressFork({el,svg,paths,deco}) {
  paths.setAttribute('opacity','.42');
  deco.setAttribute('display','none');
  const defs=el('defs',{},svg);
  const gold=el('linearGradient',{id:'beach-path',x2:'.3',y2:'1'},defs);
  for(const [offset,color] of [[0,'#fff2d6'],[.7,'#f3d09e'],[1,'#da9f7e']]){
    el('stop',{offset,'stop-color':color},gold);
  }
  for(const node of paths.querySelectorAll('[fill="#fbeecb"]'))node.setAttribute('fill','url(#beach-path)');
}

const wrap=(x,w)=>((x%w)+w)%w;
const approach=(a,b,dt,rate)=>dt?a+(b-a)*(1-Math.exp(-dt*rate)):b;

export async function createBeach(view,reduced) {
  const stage=await createPaintedStage(view,['assets/storybook/beach.webp'],surf);
  try{
    const {camera,weather,sprite,brush}=stage;
    const dune=brush(440,240,paintDune), wing=brush(76,38,paintWing), shell=brush(64,48,paintShell);
    const spray=brush(16,16,c=>{
      const g=c.createRadialGradient(8,8,0,8,8,8);
      g.addColorStop(0,'#fff8df');g.addColorStop(.24,'#fff4dbbb');g.addColorStop(1,'#fff4db00');
      c.fillStyle=g;c.fillRect(0,0,16,16);
    });
    const birds=Array.from({length:4},()=>[sprite(wing,.06,.75),sprite(wing,.06,.75)]);
    const mist=Array.from({length:reduced?0:26},()=>sprite(spray,.5,.5));
    const shells=Array.from({length:6},()=>sprite(shell,.5,.75));
    const grasses=Array.from({length:4},()=>sprite(dune,.5,.98));
    let time=0, focus=0, dusk=.08, flash=0, still='', grade;
    function draw({dt,scroll,unit,top,progress,question,velocity=0}){
      if(stage.destroyed)return;
      const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight),key=w+'/'+h;
      const pose=[key,scroll,unit,top,progress,question].join('/');
      if(reduced&&still===pose)return;
      still=pose;
      const step=reduced?0:dt;
      time+=step;
      focus=approach(focus,Number(question),step,3.4);
      dusk=approach(dusk,.06+.83*progress,step,1.4);
      flash=Math.max(0,flash-step*.64);
      grade?.(dusk*.82);
      camera.set([scroll,unit,top,reduced?1:1+.055*focus+.025*velocity+.023*Math.exp(-time*.5)]);
      weather.set([time,dusk,flash,focus]);
      const scale=Math.min(w/900,h/630,1.6);
      for(const [i,pair] of birds.entries()){
        const seed=i*2.39996;
        const x=wrap(w*(.23+i*.28)+time*(12+i*2)-scroll*.075/unit,w+110)-55;
        const y=h*(.12+i*.031)+Math.sin(time*.49+seed)*15*scale;
        const flap=time*(3+i*.2)+seed, gliding=Math.sin(time*.47+seed)>.08;
        for(const [side,s] of pair.entries()){
          const dir=side?1:-1;
          s.position.set(x,y);
          s.scale.set(dir*scale*(.18+i*.033),scale*(.16+i*.029)*(gliding?.76:.5+.48*Math.cos(flap)));
          s.rotation=dir*.13+Math.sin(time*.48+seed)*.24;
          s.alpha=(.68+i*.07)*(1-focus*.65);
        }
      }
      for(const [i,s] of mist.entries()){
        const z=wrap(time*.42+i*.618,1);
        s.position.set(wrap(w*(i*.382)+time*8-scroll*.18/unit,w+30)-15,h*(.35-z*.065)+Math.sin(i*9.5+time)*h*.034);
        s.scale.set(.28+scale*z*.65);
        s.alpha=Math.sin(z*Math.PI)*(.34+flash*.23)*(1-.66*focus);
      }
      for(const [i,s] of shells.entries()){
        s.position.set(wrap(w*(.09+i*.193)-scroll*(.61+i*.078)/unit,w+60)-30,h*(.63+(i%3)*.10));
        s.scale.set((.24+i%3*.065)*scale);
        s.rotation=(i%2?1:-1)*(.18+i*.06);
        s.tint=dusk>.5?0xe9c5b8:0xfff0da;
        s.visible=focus<.75;
      }
      for(const [i,s] of grasses.entries()){
        const spacing=Math.max(w*.49,h*.46);
        s.position.set(wrap(i*spacing-scroll*1.14/unit,spacing*grasses.length)-spacing*.21,h+27*scale);
        s.scale.set((i%2?1:-1)*scale*(.73+i*.07),scale*(.73+i*.07));
        s.rotation=Math.sin(time*.86+i*2.5)*.043;
      }
      stage.render(w,h);
    }
    draw({dt:0,scroll:0,unit:1,top:0,progress:0,question:false});
    return {draw,destroy:stage.destroy,dressFork,paintBridge:paintJungleBridge,
      lightCast(...args){grade=lightCast(...args);}, cheer(){if(!reduced)flash=1;}};
  }catch(error){stage.destroy();throw error;}
}

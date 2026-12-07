import { createPaintedStage } from '../pixi-stage.js';
import { paintJungleBridge } from '../pixi-jungle/bridge.js';
import { lightCast } from '../pixi-jungle/cast.js';
import { BIOMES } from './biomes.js';
import { atmosphere } from './atmosphere.js';

const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const wrap=value=>value-Math.floor(value);
const blend=(from,to,dt,speed)=>dt?from+(to-from)*(1-Math.exp(-dt*speed)):to;

function paintMote(c,mode) {
  const halo=c.createRadialGradient(24,24,0,24,24,24);
  halo.addColorStop(0,'#fff9e6');halo.addColorStop(.24,'#fff9e6ab');halo.addColorStop(1,'#fff9e600');
  if(['firefly','vapor','sand','star'].includes(mode)){
    c.fillStyle=halo;c.fillRect(0,0,48,48);
  }
  c.save();
  c.translate(24,24);
  c.fillStyle='#fff9e4';c.strokeStyle='#fff9e4';c.lineCap='round';
  if(mode==='star'){
    c.beginPath();c.moveTo(0,-14);c.quadraticCurveTo(2,-2,10,0);c.quadraticCurveTo(2,2,0,14);
    c.quadraticCurveTo(-2,2,-10,0);c.quadraticCurveTo(-2,-2,0,-14);c.fill();
  }
  if(mode==='snow'){
    c.lineWidth=1.5;
    for(let i=0;i<6;i++){
      c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,17);
      c.moveTo(-4,10);c.lineTo(0,14);c.lineTo(4,10);c.stroke();
    }
  }
  if(mode==='leaf'||mode==='petal'){
    c.beginPath();c.moveTo(-17,9);c.bezierCurveTo(-14,-13,4,-16,17,-10);
    c.bezierCurveTo(13,1,1,17,-17,9);c.fill();
    c.strokeStyle='#ddaa798e';c.lineWidth=1.7;
    c.beginPath();c.moveTo(-15,8);c.quadraticCurveTo(0,3,14,-9);c.stroke();
  }
  if(mode==='seed'||mode==='fiber'){
    c.lineWidth=1.3;
    c.beginPath();c.moveTo(-4,12);c.quadraticCurveTo(2,1,1,-7);
    for(let i=-2;i<=2;i++){c.moveTo(1,-7);c.quadraticCurveTo(i*4,-12,i*5,-17);}
    c.stroke();
  }
  if(mode==='firefly'){
    c.beginPath();c.ellipse(0,0,3.8,2.4,-.23,0,Math.PI*2);c.fill();
  }
  c.restore();
}

function paintForeground(c,habitat){
  c.translate(142,180);
  const ice=habitat==='ice',forest=habitat==='forest',fairy=habitat==='fairy';
  const washes=ice?['#516d84','#abbecb','#d9eef6']:forest?['#334d3c','#617444','#91a65d']:
    fairy?['#4e6f67','#708f70','#c697ae']:['#567146','#8e9b55','#c1ad77'];
  for(let i=0;i<22;i++){
    const a=i*2.39996, x=Math.cos(a)*119, y=-(.55+.45*Math.sin(a*.51))*147;
    c.beginPath();c.moveTo(i*2-21,0);
    if(ice){c.lineTo(x*.52,y*.73);c.lineTo(x,y);c.lineTo(x*1.12,y*.61);}
    else {
      c.quadraticCurveTo(x*.19,y*.63,x,y);
      c.quadraticCurveTo(x*.68,y*.56,x*.45,-3);
    }
    c.fillStyle=washes[i%3];c.fill();
    if(ice||fairy||i%4===0){
      c.beginPath();c.ellipse(x*.84,y*.86,ice?3.5:5,ice?7:4,-.3,0,Math.PI*2);
      c.fillStyle=ice?'#f2fcff':fairy?'#ffd3e7':'#f9e3ae';c.fill();
    }
  }
}

function dressedDoors({el,svg,paths,doors,live},palette,panorama){
  if(panorama)paths.setAttribute('opacity','.61');
  const defs=el('defs',{},svg);
  const glaze=el('linearGradient',{id:'story-door-wash',x1:'0',x2:'.3',y1:'0',y2:'1'},defs);
  el('stop',{offset:0,'stop-color':'#fff4d8','stop-opacity':.27},glaze);
  el('stop',{offset:.51,'stop-color':'#fff4d8','stop-opacity':0},glaze);
  el('stop',{offset:1,'stop-color':'#352942','stop-opacity':.21},glaze);
  for(const {leaf} of doors){
    const panel=leaf.firstElementChild;
    el('path',{d:panel.getAttribute('d'),fill:'url(#story-door-wash)'},leaf);
  }
  const lamp=el('radialGradient',{id:'story-landing'},defs);
  el('stop',{offset:0,'stop-color':palette,'stop-opacity':.35},lamp);
  el('stop',{offset:1,'stop-color':palette,'stop-opacity':0},lamp);
  for(const {g,dw,dh} of doors){
    const glow=el('ellipse',{rx:dw*.77,ry:dh*.19,cy:1,fill:'url(#story-landing)'},g);
    g.insertBefore(glow,g.firstChild);
  }
  for(const node of live.querySelectorAll('[fill^="#"]')){
    const id='jungle-ink-'+node.getAttribute('fill').slice(1);
    if(document.getElementById(id))node.setAttribute('fill','url(#'+id+')');
  }
}

export async function createStoryWorld(view,reduced,habitat){
  const scene=BIOMES[habitat], panorama=Boolean(scene.painting);
  const stage=await createPaintedStage(view,scene.painting?[scene.painting]:[],atmosphere(habitat,panorama),{
    uLight:{value:new Float32Array(scene.light),type:'vec3<f32>'},
    uDusk:{value:new Float32Array(scene.dusk),type:'vec3<f32>'}
  });
  const lamp=scene.light.map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');
  try{
    const {brush,sprite,camera,weather}=stage;
    const dust=brush(48,48,c=>paintMote(c,scene.motif));
    const particles=Array.from({length:reduced?0:34},(_,i)=>{
      const item=sprite(dust,.5,.5);
      const variant=i%5;
      const tones={firefly:[0xfdf597,0xd5ec80],petal:[0xffabc8,0xffd9e8],leaf:[0xd9a963,0xb7c475],
        fiber:[0xffbfa6,0xffe6ce],star:[0xc4d8ff,0xffefb8]};
      const theme=tones[scene.motif];
      item.tint=theme?theme[variant%2]:parseInt(lamp,16);
      return item;
    });
    const silhouettes=[];
    if(panorama){
      const texture=brush(284,184,c=>paintForeground(c,habitat));
      for(let i=0;i<4;i++)silhouettes.push(sprite(texture,.5,.98));
    }
    let time=0, focus=0,dusk=.07,flash=0,still='',grade;
    function draw({dt,scroll,unit,top,progress,question,velocity=0,horn}){
      if(stage.destroyed)return;
      const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);
      if(reduced){
        const pose=[w,h,scroll,unit,top,progress,question].join('/');
        if(still===pose)return;
        still=pose;
      }
      const step=reduced?0:dt;
      time+=step;flash=Math.max(0,flash-step*.64);
      focus=blend(focus,Number(question),step,3.2);
      dusk=blend(dusk,.08+progress*scene.grade,step,1.5);
      grade?.(dusk);
      camera.set([scroll,unit,top,reduced?1:1+.038*focus+.025*velocity]);
      weather.set([time,dusk,flash,focus]);
      const scale=clamp(Math.min(w/810,h/630),.39,1.65);
      const [sky,floor]=scene.band;
      for(const [i,sprite] of particles.entries()){
        const seed=i*2.39996, depth=.16+(i%9)*.097;
        const slip=scene.motion==='gust'?.087:scene.motion==='hover'?.004:.021;
        const sink=scene.motion==='fall'?.055:scene.motion==='float'?-.012:0;
        const px=wrap(i*.618+time*slip*depth-scroll*depth*.57/(unit*(w+80)));
        const py=wrap(i*.414+time*sink*depth);
        let x=px*(w+80)-40+Math.sin(time*(.39+depth*.62)+seed)*scale*24;
        let y=h*(sky+(floor-sky)*py)+Math.cos(time*.61+seed)*scale*13;
        if(scene.motif==='firefly'&&i<3&&horn&&!question){
          const near=clamp((1-velocity)*(.52+.20*Math.sin(time*.49+seed)),0,1);
          x+=(horn.x+Math.sin(time+seed)*52*scale-x)*near;
          y+=(horn.y+Math.cos(time*.81+seed)*23*scale-y)*near;
        }
        sprite.position.set(x,y);
        const size=scene.motif==='vapor'?.9+depth:depth*.55+.08;
        sprite.scale.set(size*scale*(1+flash*.18));
        sprite.rotation=seed+Math.sin(time*.87+seed)*1.3;
        const pulse=scene.motif==='firefly'||scene.motif==='star'?.30+.70*Math.sin(time*(1.4+depth)+seed)**2:.77;
        sprite.alpha=pulse*(.35+.44*depth)*(1-focus*.65);
      }
      for(const [i,plant] of silhouettes.entries()){
        const bend=habitat==='ice'?.006:.041, spacing=Math.max(w*.53,h*.42);
        plant.position.set(wrap(i/4-scroll*1.2/(unit*spacing*4))*spacing*4-spacing*.19,h+17*scale);
        plant.scale.set((i%2?-1:1)*scale*(.73+i*.083),scale*(.73+i*.083));
        plant.rotation=Math.sin(time*.97+i*1.33)*bend;
        plant.alpha=.88-focus*.29;
      }
      stage.render(w,h);
    }
    draw({dt:0,scroll:0,unit:1,top:0,progress:0,question:false});
    return {draw,panorama,paintBridge:habitat==='forest'||habitat==='meadow'?paintJungleBridge:undefined,destroy:stage.destroy,cheer(){if(!reduced)flash=1;},
      lightCast(...args){grade=lightCast(...args);},
      dressFork(parts){dressedDoors(parts,'#'+lamp,panorama);}
    };
  }catch(error){stage.destroy();throw error;}
}

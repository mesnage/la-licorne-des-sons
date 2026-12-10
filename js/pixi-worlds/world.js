import { createIceSea, iceArt, iceLandings } from './ice-sea.js';
import { createCloudBanks } from './cloud-sea.js';
import { createPaintedStage } from '../pixi-stage.js';
import { paintedFraming } from './camera.js';
import { paintForeground, paintTreeFerns, paintGlider } from './foreground.js';
import { lightCast } from '../pixi-jungle/cast.js';
import { BIOMES } from './biomes.js';
import { atmosphere } from './atmosphere.js';

import { volcanicCue } from './volcano.js';

const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const wrap=value=>value-Math.floor(value);
const blend=(from,to,dt,speed)=>dt?from+(to-from)*(1-Math.exp(-dt*speed)):to;

const dinosaurCoats={
  brachiosaurus:['#578f85','#c7d39b'],
  stegosaurus:['#698557','#e3a771'],
  triceratops:['#917861','#edcb9b'],
  parasaurolophus:['#a47b90','#f0c5ab'],
  tyrannosaurus:['#6d8978','#dfbd86']
};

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
  if(mode==='leaf'){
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

function dressedDoors({el,svg,paths,doors,live},palette){
  paths.setAttribute('opacity','.88');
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
  if(habitat==='meadow'){
    try{
      const {createMeadow}=await import('../pixi-meadow/game.js');
      return await createMeadow(view,reduced,{lightCast,dress:parts=>dressedDoors(parts,'#ffe5ac')});
    }catch(error){console.warn('La nouvelle prairie est indisponible. Chargement du panorama.',error);}
  }
  if(habitat==='clouds'){
    try{
      const {createVoyage}=await import('../pixi-clouds/game.js');
      return await createVoyage(view,reduced,{lightCast,dress:parts=>dressedDoors(parts,'#e4e6ff')});
    }catch(error){console.warn('Le voyage dans les nuages est indisponible. Chargement du panorama.',error);}
  }
  if(habitat==='peluches'){
    try{
      const {createPlush}=await import('../pixi-plush/game.js');
      return await createPlush(view,reduced,{lightCast,dress:parts=>dressedDoors(parts,'#ffe2b6')});
    }catch(error){console.warn('La chambre est indisponible. Chargement du panorama.',error);}
  }
  if(habitat==='desert'){
    try{
      const {createDesert}=await import('../pixi-desert/game.js');
      return await createDesert(view,reduced,{lightCast,dress:parts=>dressedDoors(parts,'#ffe5ac')});
    }catch(error){console.warn('L’oasis est indisponible. Chargement du panorama.',error);}
  }
  if(habitat==='forest'){
    try{
      const {createCanopy}=await import('../pixi-canopy/game.js');
      return await createCanopy(view,reduced,{lightCast,dress:parts=>dressedDoors(parts,'#efda9a')});
    }catch(error){console.warn('La canopée est indisponible. Chargement de la clairière.',error);}
  }
  if(habitat==='forest'){
    try{
      const {createForest}=await import('../pixi-forest/game.js');
      return await createForest(view,reduced,{lightCast,dress:parts=>dressedDoors(parts,'#ffe8a3')});
    }catch(error){console.warn('La clairière est indisponible. Chargement du panorama.',error);}
  }
  if(habitat==='moon'){
    try{
      const {createMoon}=await import('../pixi-moon/game.js');
      return await createMoon(view,reduced,{lightCast,dress:parts=>dressedDoors(parts,'#c7dcff')});
    }catch(error){console.warn('Le bassin lunaire est indisponible. Chargement du panorama.',error);}
  }
  if(habitat==='ice'){
    try{
      const {createPolarWorld}=await import('../pixi-polar/game.js');
      return await createPolarWorld(view,reduced,{lightCast,dress:parts=>{dressedDoors(parts,'#cef4fc');iceLandings(parts);}});
    }catch(error){console.warn('Le détroit polaire est indisponible. Chargement du panorama.',error);}
  }
  if(habitat==='prehistoric'){
    // The valley has its own stage (js/pixi-valley/game.js). The panorama below stays as its safety net.
    try{
      const {createValleyWorld}=await import('../pixi-valley/game.js');
      return await createValleyWorld(view,reduced,{coats:dinosaurCoats,lightCast,dress:parts=>dressedDoors(parts,'#ffc463')});
    }catch(error){console.warn('La nouvelle vallée est indisponible. Chargement du panorama.',error);}
  }
  const scene=BIOMES[habitat], plate=new Float32Array(4);
  const primal=habitat==='prehistoric', cue=new Float32Array(3);
  const cloudSea=habitat==='clouds';
  const polar=habitat==='ice';
  const paintings=[scene.painting];
  if(polar)paintings.push(...iceArt);
  if(primal)paintings.push('assets/pixi-worlds/fern-canopy.webp');
  if(cloudSea)paintings.push('assets/pixi-worlds/cloud-tower.webp','assets/pixi-worlds/cloud-bank.webp');
  const stage=await createPaintedStage(view,paintings,atmosphere(habitat),{
    ...(primal?{uVolcano:{value:cue,type:'vec3<f32>'}}:{}),
    uPlate:{value:plate,type:'vec4<f32>'},
    uCrop:{value:new Float32Array([scene.lift,scene.aim]),type:'vec2<f32>'},
    uLawn:{value:new Float32Array(scene.lawn),type:'vec4<f32>'},
    uLight:{value:new Float32Array(scene.light),type:'vec3<f32>'},
    uDusk:{value:new Float32Array(scene.dusk),type:'vec3<f32>'}
  });
  const lamp=scene.light.map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');
  try{
    const {brush,sprite,camera,weather}=stage;
    const ice=polar?createIceSea(stage):null;
    const drawClouds=cloudSea?createCloudBanks(stage):null;
    const dust=brush(48,48,c=>paintMote(c,primal?'firefly':scene.motif));
    const particles=Array.from({length:reduced?0:34},(_,i)=>{
      const item=sprite(dust,.5,.5);
      const variant=i%5;
      const tones={firefly:[0xfdf597,0xd5ec80],leaf:[0xd9a963,0xb7c475],
        fiber:[0xffbfa6,0xffe6ce],star:[0xc4d8ff,0xffefb8]};
      const theme=tones[scene.motif];
      item.tint=theme?theme[variant%2]:parseInt(lamp,16);
      if(primal)item.tint=[0xffcb74,0xff9459,0xffe6a3][i%3];
      return item;
    });
    let skyward=0;
    const texture=cloudSea||polar?null:primal?brush(336,240,paintTreeFerns):brush(312,192,c=>paintForeground(c,habitat));
    const silhouettes=Array.from({length:texture?6:0},()=>sprite(texture,.5,.98));
    const gliders=[];
    if(primal&&!reduced){
      const wing=brush(72,44,paintGlider);
      for(let i=0;i<3;i++)gliders.push([sprite(wing,.06,.70),sprite(wing,.06,.70)]);
    }
    const canopy=primal?[sprite(stage.textures[0],0,0),sprite(stage.textures[0],0,0)]:[];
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
      const shot=paintedFraming(scroll,unit,top,w,h);
      if(primal){
        skyward=volcanicCue(time,reduced,cue);
        // A single establishing pan eases onto the crater as the valley opens.
        if(!reduced)shot.cliffs-=.042*Math.exp(-time*.78);
      }
      if(cloudSea){
        // Keep both the sun and its castle in portrait, including late in the journey.
        shot.span=Math.max(.43,shot.span);
        shot.cliffs=-.096+shot.cliffs*.17-(reduced?0:.018*Math.exp(-time*.75));
      }
      ice?.draw(time,scroll,unit,w,h,shot.shore,focus);
      drawClouds?.(time,scroll,unit,w,h,focus);
      plate.set([shot.shore,shot.span,shot.cliffs,shot.clouds]);
      camera.set([scroll,unit,top,1]);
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
        if(primal)y=h*(.84-.68*wrap(i*.414+time*(.016+.028*depth)))+Math.cos(time*.7+seed)*9*scale;
        sprite.position.set(x,y);
        const size=primal?.12+.25*depth:scene.motif==='vapor'?.10+depth*.26:depth*.55+.08;
        sprite.scale.set(size*scale*(1+flash*.18));
        sprite.rotation=seed+Math.sin(time*.87+seed)*1.3;
        const pulse=scene.motif==='firefly'||scene.motif==='star'?.30+.70*Math.sin(time*(1.4+depth)+seed)**2:.77;
        sprite.alpha=pulse*(.35+.44*depth)*(1-focus*.65);
      }
      for(const [i,pair] of gliders.entries()){
        const seed=i*2.39996;
        const x=wrap(i*.36+.16+time*(.023+i*.006)-scroll*.12/(unit*(w+150)))*(w+150)-75;
        const y=h*(.24+i*.047)+Math.sin(time*.49+seed)*15*scale;
        const flap=.50+.48*Math.cos(time*(3+i*.2)+seed);
        const beat=Math.sin(time*.43+seed)>.0?.77:flap;
        for(const [side,s] of pair.entries()){
          const dir=side?1:-1,k=(.17+i*.041)*scale;
          s.position.set(x,y);s.scale.set(dir*k,k*beat);
          s.rotation=(primal?skyward*.12:0)+dir*.13+Math.sin(time*.47+seed)*.22;
          s.alpha=(.72+i*.06)*(1-focus*.66);
        }
      }
      for(const [i,plant] of silhouettes.entries()){
        const far=i>=4, bend=['ice','moon','peluches'].includes(habitat)?.006:.033;
        const spacing=Math.max(w*.51,h*.34), count=far?2:4, depth=far?.59:1.28;
        const x=wrap((i%4)/count+Number(far)*.15-scroll*depth/(unit*spacing*count))*spacing*count-spacing*.22;
        plant.position.set(x,far?h*.83:h+19*scale);
        const k=scale*(far?.49:.78+i%3*.15)*(primal?1.20:1);
        plant.scale.set((i%2?-1:1)*k,k);
        plant.rotation=Math.sin(time*.94+i*1.61)*bend;
        plant.alpha=(far?.66:.94)*(1-focus*.31);
      }
      for(const [i,fronds] of canopy.entries()){
        const slide=scroll/(scroll+1500);
        const k=Math.min(w/810,h/630)*(i?.62:.87);
        fronds.position.set(i?w+10+w*.07*slide:-12-w*.13*slide,-8*k-focus*17*k);
        fronds.scale.set(i?-k:k,k);
        fronds.rotation=(i?-1:1)*.012*Math.sin(time*.66+i);
      }
      stage.render(w,h);
    }
    draw({dt:0,scroll:0,unit:1,top:0,progress:0,question:false});
    return {draw,ice,get skyward(){return skyward;},faunaCoats:primal?dinosaurCoats:undefined,destroy:stage.destroy,cheer(){if(!reduced)flash=1;},
      lightCast(...args){grade=lightCast(...args);},
      dressFork(parts){dressedDoors(parts,'#'+lamp);if(polar)iceLandings(parts);}
    };
  }catch(error){stage.destroy();throw error;}
}

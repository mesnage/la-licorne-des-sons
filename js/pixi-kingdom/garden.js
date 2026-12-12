import { createPaintedStage } from '../pixi-stage.js';
import { lightCast } from '../pixi-jungle/cast.js';
import { falls } from './falls.js';
import { paintedFraming } from '../pixi-worlds/camera.js';

const wrap = x => x-Math.floor(x);
const ease = (a,b,dt,speed) => dt ? a+(b-a)*(1-Math.exp(-dt*speed)) : b;
const TAU=Math.PI*2;
const palette=['#edc3d4','#c883a7','#a895cd','#f5e1ca'];

function petal(c,r,outer,inner){
  const glaze=c.createLinearGradient(-r,-r,r,r);
  glaze.addColorStop(0,outer);glaze.addColorStop(1,inner);
  c.beginPath();c.moveTo(0,r*.78);c.bezierCurveTo(-r*.89,r*.11,-r*.78,-r,0,-r*.77);
  c.bezierCurveTo(r*.71,-r,r*.90,r*.09,0,r*.78);
  c.fillStyle=glaze;c.fill();
  c.beginPath();c.moveTo(0,r*.55);c.quadraticCurveTo(-2,0,-r*.14,-r*.56);
  c.strokeStyle='#fff0e699';c.lineWidth=.8;c.stroke();
}

function blossom(c,x,y,size,variant){
  c.save();c.translate(x,y);
  for(let i=0;i<5;i++){
    c.rotate(TAU/5);
    c.save();c.translate(0,-size*.49);
    petal(c,size*.73,'#ffe7e8',palette[variant]);c.restore();
  }
  c.fillStyle='#edc87e';
  for(let i=0;i<10;i++){
    const a=i*2.39996,r=Math.sqrt(i)*size*.09;
    c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r,Math.max(1,size*.08),0,TAU);c.fill();
  }
  c.restore();
}

function paintBough(c){
  c.beginPath();c.moveTo(-26,-13);c.bezierCurveTo(120,12,206,106,407,112);
  c.bezierCurveTo(252,132,142,36,-25,19);c.closePath();
  const bark=c.createLinearGradient(0,0,0,140);
  bark.addColorStop(0,'#b99188');bark.addColorStop(.4,'#775f68');bark.addColorStop(1,'#514458');
  c.fillStyle=bark;c.fill();
  c.lineCap='round';
  for(let i=0;i<9;i++){
    const x=22+i*40,y=18+i*11;
    const dx=Math.cos(i*2.399)*54,dy=41+Math.sin(i)*28;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.32,y+dy*.86,x+dx,y+dy);
    c.strokeStyle=i%2?'#6d5665':'#917477';c.lineWidth=4;c.stroke();
    for(let k=0;k<8;k++){
      const a=i*2.399+k*2.39996,r=6+Math.sqrt(k)*10;
      const bx=x+dx+Math.cos(a)*r,by=y+dy+Math.sin(a)*r*.69;
      if(k%3===0){c.beginPath();c.ellipse(bx,by,11,4,a,0,TAU);c.fillStyle='#81905a';c.fill();}
      blossom(c,bx,by,5+(i*3+k*7)%7,(i+k)%4);
    }
  }
}

function paintVerge(c){
  c.translate(147,175);
  for(let i=0;i<27;i++){
    const a=i*2.39996,dx=Math.sin(a)*123,dy=-42-(.5+.5*Math.cos(a*1.7))*96;
    const from=Math.sin(a*.44)*43;
    c.beginPath();c.moveTo(from,0);c.quadraticCurveTo(dx*.52,dy*.58,dx,dy);
    c.strokeStyle=i%2?'#7b8d5d':'#4c715d';c.lineWidth=2.3;c.stroke();
    for(const dir of [-1,1]){
      const x=from+dx*.62,y=dy*.65;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dir*6,y-23,x+dir*21,y-20);
      c.quadraticCurveTo(x+dir*22,y-6,x,y);c.fillStyle=dir>0?'#889969':'#5f8068';c.fill();
    }
    if(i%4===0)blossom(c,dx,dy,7+i%5,(i+1)%4);
    if(i%4===1)for(let k=0;k<6;k++){
      const f=k/6;
      c.beginPath();c.ellipse(dx*(1-f*.24),dy+f*25,3+k*.3,3,-.4,0,TAU);
      c.fillStyle=k%2?'#c3a9d8':'#8972b3';c.fill();
    }
  }
}

function paintWing(c){
  c.beginPath();c.moveTo(4,27);c.bezierCurveTo(8,9,38,1,53,4);
  c.bezierCurveTo(56,15,45,24,28,26);c.bezierCurveTo(39,30,31,43,21,40);
  c.quadraticCurveTo(9,36,4,27);
  const glaze=c.createLinearGradient(8,25,48,8);
  glaze.addColorStop(0,'#624c91');glaze.addColorStop(.33,'#aea1df');
  glaze.addColorStop(.68,'#f8b9b7');glaze.addColorStop(1,'#835d9d');
  c.fillStyle=glaze;c.fill();c.strokeStyle='#65537b';c.lineWidth=1.6;c.stroke();
  for(const [x,y] of [[48,8],[42,10],[44,15],[24,35]]){
    c.beginPath();c.ellipse(x,y,2,1.3,-.4,0,TAU);c.fillStyle='#fff1cb';c.fill();
  }
}

function dressDoors({el,svg,paths,doors,live}){
  paths.setAttribute('opacity','.93');
  const defs=el('defs',{},svg);
  const glaze=el('linearGradient',{id:'kingdom-ivory',x1:'0',x2:'.2',y1:'0',y2:'1'},defs);
  for(const [offset,color] of [[0,'#fff6dc'],[.47,'#e7d4be'],[1,'#d7adbc']])el('stop',{offset,'stop-color':color},glaze);
  for(const node of paths.querySelectorAll('[fill="#fbe6dc"]'))node.setAttribute('fill','url(#kingdom-ivory)');
  for(const {g,dw,dh} of doors){
    const arch=el('g',{},null);g.insertBefore(arch,g.firstChild);
    el('ellipse',{rx:dw*.66,ry:dh*.055,cy:5,fill:'#715e7b',opacity:.39},arch);
    el('path',{d:`M${-dw*.57} 3Q0 ${-dh*.03} ${dw*.57} 3v6Q0 ${dh*.09} ${-dw*.57} 9Z`,fill:'url(#kingdom-ivory)'},arch);
    const ornament=el('g',{},g);
    for(const dir of [-1,1]) {
      const curve=`M${dir*dw*.53} 3Q${dir*dw*.70} ${-dh*.26} ${dir*dw*.50} ${-dh*.54}`;
      el('path',{d:curve,fill:'none',stroke:'#607c6e','stroke-width':Math.max(1,dw*.015)},ornament);
      for(let i=0;i<6;i++){
        const x=dir*dw*(.53+.073*Math.sin(i/6*Math.PI)),y=-dh*(i/6)*.52;
        el('ellipse',{cx:x,cy:y,rx:dw*.037,ry:dw*.022,fill:i%2?'#b67eab':'#e5acc4',
          transform:`rotate(${dir*(i%2?34:-34)} ${x} ${y})`},ornament);
      }
    }
  }
  for(const node of live.querySelectorAll('[fill^="#"]')){
    const id='jungle-ink-'+node.getAttribute('fill').slice(1);
    if(document.getElementById(id))node.setAttribute('fill','url(#'+id+')');
  }
}

export async function createKingdom(view,reduced,preview=false){
  try{
    const {createRealm}=await import('./realm.js');
    return await createRealm(view,reduced,{dress:dressDoors,lightCast,paintWing,paintVerge,preview});
  }catch(error){console.warn('Le nouveau royaume est indisponible. Chargement du jardin peint.',error);}

  const framing=new Float32Array([.50,.50,0,0]);
  const stage=await createPaintedStage(view,['assets/storybook/fairy.webp'],falls,{
    uFraming:{value:framing,type:'vec4<f32>'}
  });
  try {
    const {brush,sprite,camera,weather}=stage;
    const wing=brush(56,44,paintWing);
    const drift=brush(40,40,c=>{c.translate(20,20);petal(c,13,'#fff3df','#db91b3');});
    const glow=brush(48,48,c=>{
      const light=c.createRadialGradient(24,24,0,24,24,24);
      light.addColorStop(0,'#fff9d8');light.addColorStop(.21,'#ffe9bdc0');
      light.addColorStop(.50,'#b3eddf45');light.addColorStop(1,'#b3eddf00');
      c.fillStyle=light;c.fillRect(0,0,48,48);
    });
    const bough=brush(438,215,paintBough), verge=brush(294,180,paintVerge);
    const branches=[sprite(bough,.03,.02),sprite(bough,.03,.02)];
    const banks=Array.from({length:7},()=>sprite(verge,.5,.98));
    const spray=Array.from({length:reduced?0:14},()=>sprite(glow,.5,.5));
    const petals=Array.from({length:reduced?0:26},()=>sprite(drift,.5,.5));
    const butterflies=Array.from({length:reduced?0:3},()=>[sprite(wing,.06,.65),sprite(wing,.06,.65)]);
    let t=0, focus=0, dusk=.04, flash=0, visit=0, grade, still='';
    function draw({dt,scroll,unit,top,progress,question,velocity=0,horn}){
      if(stage.destroyed)return;
      const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);
      const pose=[w,h,scroll,unit,top,progress,question].join('/');
      if(reduced&&still===pose)return;
      still=pose;
      const step=reduced?0:dt;
      t+=step;flash=Math.max(0,flash-step*.48);
      focus=ease(focus,Number(question),step,3.8);
      dusk=ease(dusk,.06+.69*progress,step,1.45);
      grade?.(dusk*.63);
      const shot=paintedFraming(scroll,unit,top,w,h);
      camera.set([scroll,unit,top,1]);
      framing.set([shot.shore,shot.span,shot.cliffs,shot.clouds]);
      weather.set([t,dusk,flash,focus]);
      const scale=Math.min(w/720,h/640,1.65);
      for(const [i,s] of branches.entries()){
        const travel=scroll/(scroll+750)*w*.084;
        s.position.set((i?w+34:-13)-travel,-12);
        const k=scale*(i?.64:.84);
        s.scale.set(i?-k:k,k);
        s.rotation=(i?-.09:.052)+Math.sin(t*.79+i)*.014;
        s.tint=i?0xeed4ed:0xf4dddf;
        s.alpha=.91-.24*focus;
      }
      for(const [i,s] of banks.entries()){
        const far=i>=5;
        const gap=Math.max(w*.45,h*.26);
        const x=far?wrap(i*.618-scroll*.94/(unit*(w+280)))*(w+280)-140:
          wrap(i/5-scroll*1.24/(unit*gap*5))*gap*5-gap*.21;
        s.position.set(x,far?h*.83:h+27*scale);
        const k=scale*(far?.45:.77+(i%3)*.14);
        s.scale.set(i%2?-k:k,k);
        s.rotation=Math.sin(t*.83+i*1.36)*.042;
        s.alpha=far?.66:1;
      }
      // Droplets rise from the same world layer as the lower painted falls.
      const aim=Math.max(.003+shot.span/2,Math.min(.997-shot.span/2,.634+shot.cliffs));
      const basin=w*(.5+(.622-aim)/shot.span), height=h*shot.shore*.92;
      for(const [i,s] of spray.entries()){
        const seed=i*2.39996, life=wrap(i*.618+t*(.24+(i%3)*.035));
        s.position.set(basin+(Math.sin(seed)*105*life+Math.sin(t*.52+seed)*9)*scale,
          height-42*life*scale+Math.cos(seed)*13*scale);
        s.scale.set(scale*(.13+life*.19));
        s.alpha=Math.sin(life*Math.PI)*(.38+flash*.18)*(1-.67*focus);
      }
      for(const [i,s] of petals.entries()){
        const p=i*2.39996,z=.25+(i%8)*.10, y=wrap(i*.618+t*(.034+.025*z));
        const breeze=Math.sin(t*.46+p)*43*scale;
        s.position.set(wrap(i*.382+t*.016-scroll*z*.48/(unit*(w+70)))*(w+70)-35+breeze,h*(.04+y*.88));
        const k=scale*(.18+z*.37);
        s.scale.set(k*(.43+.56*Math.abs(Math.sin(t*1.73+p))),k);
        s.rotation=y*9+Math.sin(t*.89+p);
        s.alpha=Math.sin(y*Math.PI)*(.47+.37*z)*(1-focus*.66);
      }
      visit=ease(visit,horn&&!question?1:0,step,2.1);
      for(const [i,pair] of butterflies.entries()){
        const a=t*(.92+i*.19)+i*2.39996;
        const perch=i===0&&horn?visit:0;
        const driftX=w*(.34+i*.19)+Math.sin(a*.66)*50*scale;
        const driftY=h*(.39+i*.08)+Math.sin(a*1.7)*17*scale;
        const x=driftX+((horn?.x??driftX)+(22+45*Math.cos(a))*scale-driftX)*perch;
        const y=driftY+((horn?.y??driftY)-(21+14*Math.sin(a*1.3))*scale-driftY)*perch;
        for(const [j,s] of pair.entries()){
          const dir=j?1:-1,k=(.17+i*.028)*scale;
          s.position.set(x,y);
          s.scale.set(dir*k*(.19+.81*Math.abs(Math.sin(t*6.8+i))),k);
          s.rotation=Math.sin(a)*.23-dir*.19;
          s.alpha=(1-.79*focus)*(.74+i*.075)*(1-perch*velocity*.3);
        }
      }
      stage.render(w,h);
    }
    draw({dt:0,scroll:0,unit:1,top:0,progress:0,question:false});
    return {draw,panorama:true,destroy:stage.destroy,dressFork:dressDoors,
      lightCast(...args){grade=lightCast(...args);},cheer(){if(!reduced)flash=1;}};
  }catch(error){stage.destroy();throw error;}
}

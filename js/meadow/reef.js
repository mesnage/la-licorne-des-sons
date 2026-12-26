import { livingGarden } from './reef-garden.js';
import { underwaterLight } from './reef-light.js';
import { lagoon, pearlDoors } from './reef-lagoon.js';
import { palace, seaMagic } from './atlantis.js';
import { reefFriends } from './reef-friends.js';

export const REEF_SPECIES = ['baleine','dauphin','poisson-clown','poisson-papillon','chirurgien','anthias'];

// The same water stays behind the walking trail and the question doors.
export function createReef(view, reduced) {
  const canvas = document.createElement('canvas');
  // Keep the high-DPI backing store in CSS pixel coordinates, including tap targets.
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  canvas.className = 'pixi-landscape';
  canvas.setAttribute('aria-hidden', 'true');
  view.insertBefore(canvas, document.getElementById('worldA'));
  const c = canvas.getContext('2d'), {sin, cos, PI} = Math;
  const wrap = (v, n) => ((v % n) + n) % n;
  const oval = (x,y,w,h,color,angle=0) => {
    c.fillStyle=color; c.beginPath(); c.ellipse(x,y,w,h,angle,0,2*PI); c.fill();
  };
  function path(d,fill,line,width=1) {
    const p=new window.Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p);}
  }
  function shade(y,h,...colors) {
    const g=c.createLinearGradient(0,y,0,h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  const garden=livingGarden();
  const city=palace(), {halo,star,mermaid}=seaMagic(c,path,oval,shade);
  const water=underwaterLight(c,halo,star);
  const {jelly,shell,magic,turtle}=lagoon(c,{oval,path,shade,halo,star});
  let onTrail,atDoors,spell=null;
  let time=0, glow=0, targets=[];
  function mammal(x,y,size,dir,whale,phase,alpha) {
    c.save();c.translate(x,y);c.scale(size*dir,size);c.rotate(.115*cos(phase*.52));c.globalAlpha=alpha;
    const up=sin(phase)*22, back=whale?'#23487a':'#27638d';
    const skin=shade(-38,32,whale?'#82d8ec':'#bef3fa',back,whale?'#193b69':'#377caa','#89cad9');
    // Paired flukes pivot at the tip of a flexing caudal peduncle.
    c.save();c.translate(-118,up);c.rotate(-.43*cos(phase));
    path('M7 1 Q-11 -26 -43 -23 Q-36 -4 -12 1 Q-32 5 -40 24 Q-10 24 7 1',back,'#79c9e7',1.4);
    c.restore();
    path('M-3 -18 Q-16 -46 -44 -43 Q-33 -34 -35 -12',back);
    path('M25 14 Q-6 44 -26 39 Q-1 16 2 9',back);
    const head=whale?'C42 -53 102 -38 104 -6 C107 25 65 43 9 32':'C36 -38 69 -30 78 -10 Q106 -9 107 -3 Q107 3 78 4 C60 21 24 24 7 19';
    path(`M-120 ${up-5} C-87 ${up*.85} -78 -18 -19 -28 ${head} C-56 17 -71 ${up*.6+6} -120 ${up+5}Z`,skin);
    path(whale?'M103 -3 Q91 37 25 34 Q-4 33 -47 16 C32 31 84 -12 103 -3':'M105 -3 Q102 4 77 4 Q43 39 -56 11 C11 25 35 -11 77 -2Z',shade(0,36,'#effcfa','#9ad9ef'));
    if(whale)for(let i=0;i<8;i++){
      const a=i*7;
      path(`M${93-a} ${1+a*.3} q-6 ${13-a*.13} -25 ${25-a*.19}`,null,'#649ac6',1.2);
    }
    path(whale?'M46 7 Q77 15 102 -4':'M64 -1 Q73 6 104 -2',null,'#163965',1.8);
    path(whale?'M-58 -18 Q9 -48 75 -31':'M-54 -18 Q12 -34 53 -24',null,'#b3f6ff99',2);
    if(whale){
      // A constellation drifts through reflected light on each whale's back.
      for(let i=0;i<30;i++){
        const a=-61+i*4.4,b=-11+sin(i*1.8)*6-6*sin(i*.11);
        const pulse=.5+.5*cos(phase*1.2-i*.38);
        oval(a,b,1+i%3,.95,'#a4e7fd88');
        if(i%5===1){halo(a,b,9*pulse+.1,'#58faffba');star(a,b,1+2.6*pulse);}
      }
      path('M-46 -7 Q-17 -1 6 -8 M-20 -2 Q-15 0 -7 -1',null,'#70b5d77a',1.2);
    }
    c.save();c.translate(18,9);c.rotate(sin(phase-.9)*.21);
    path(whale?'M0 0 C-13 25 -63 58 -75 46 Q-54 7 -8 -4':'M-14 -7 Q-31 13 -39 31 Q-14 28 1 1',shade(-3,45,back,'#4e95bf','#abe2ee'));
    c.restore();
    const eye=whale?39:58;
    oval(eye,-1,6.6,6.2,'#87cfed');
    oval(eye,-2,5.9,6.2,'#122844');oval(eye+1,-4,1.9,1.9,'white');
    c.restore();
  }
  function fish(x,y,s,k,dir,phase) {
    c.save();c.translate(x,y);c.scale(dir*s,s);
    const color=['#ff7839','#ffc838','#4665e1','#ef679f'][k];
    c.save();c.translate(-14,0);c.scale(.7+.3*sin(phase),1);
    path('M2 0 Q-3 -9 -13 -10 L-11 0 -13 10 Q-6 9 2 0',k===2?'#ffcd3c':color);c.restore();
    if(k===1)path('M-9 0 L-11 -24 Q5 -16 8 -6 L5 7 -12 23Z',color);
    oval(0,0,17,k===1?15:10,color);
    if(k<2)for(const a of [-8,3])oval(a,0,2.4,k===1?12:9,k?'#2d4267':'#fffbea',.12);
    if(k===2)path('M-16 0 Q-4 -14 12 -3 Q-5 -3 -12 6Z','#212c64');
    oval(-3,2,6,3,'#ffdf89',-.42);oval(11,-2,2.8,2.8,'#143356');oval(12,-3,1,1,'white');c.restore();
  }
  function draw({dt,scroll,question}) {
    const w=view.clientWidth,h=view.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(window.devicePixelRatio||1,1.5,1800/Math.max(w,h));
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    }
    if(!reduced)time+=dt*(question ? .32 : 1);
    const t=time, scale=Math.min(w/680,h/680,1.6);
    c.setTransform(ratio,0,0,ratio,0,0);
    water(w,h,t,scroll,question);
    (question ? atDoors : onTrail)?.(t);
    function layer(height,shift,opacity) {
      const width=height*garden.width/garden.height;
      c.globalAlpha=opacity;
      for(let x=-wrap(scroll*shift,width);x<w;x+=width)c.drawImage(garden,x,h-height,width+.5,height);
      c.globalAlpha=1;
    }
    const portrait=w<h, palaceScale=Math.min(w/590,h/(portrait?780:610));
    const cx=w*(portrait?.555:.675)-sin(scroll*.00048)*w*.027;
    const base=h*.05+420*palaceScale;
    targets=[];
    function swim(start,lane,s,dir,whale,speed,phase,alpha=1) {
      const z=scale*s,margin=165*z,cycle=w+2*margin;
      const x=wrap(w*start+margin+dir*t*speed*scale-scroll*.045,cycle)-margin;
      const y=h*(lane+.033*sin(t*.54+phase));
      mammal(x,y,z,dir,whale,t*(whale?1.36:2.7)+phase,question?alpha*.65:alpha);
      targets.push({x,y,r:90*z,species:whale?'baleine':'dauphin'});
    }
    swim(.92,.31,.73,-1,true,19,3,.44);
    c.save();c.translate(cx,base);c.scale(palaceScale,palaceScale);
    c.globalAlpha=question?.45:.92;
    halo(0,-195,300,'#8effffd9');
    for(let i=0;i<30;i++){
      const p=wrap(i*.618+t*.072,1);
      const x=sin(i*23+t*.4)*226;
      oval(x,-80-275*p,2,2,'#fffaaf91');
    }
    // Two fine celestial rings appear behind the spires.
    c.save();c.translate(0,-195);
    for(const r of [172,182]){
      c.beginPath();c.arc(0,0,r,Math.PI,2*Math.PI);
      c.lineWidth=1.1;c.strokeStyle='#ffedaf8c';c.stroke();
    }
    for(let i=0;i<25;i++){
      const a=PI*i/24,r=177;
      const x=r*cos(a),y=-r*sin(a);
      if(i%4===0)star(x,y,5+2*cos(t+i));
      else oval(x,y,2,2,'#fff6c1');
    }
    c.restore();
    c.drawImage(city,-480,-420,960,420);
    for(let i=-6;i<=6;i++){
      const x=i*28;
      halo(x,-79,19+7*sin(1.7*t+i),'#ffbc5a8a');
      oval(x,-82,2.6,5,'#ffeda1');
    }
    for(const [x,y] of [[0,-399],[-133,-311],[133,-311],[-269,-310],[269,-310],[0,-105]]){
      const size=glow?22:9+4*sin(t*1.6+x);
      halo(x,y,4*size,'#ffea99cc');star(x,y,size);
    }
    c.restore();
    layer(Math.min(h*.69,w*.86),.14,.32);
    swim(.24,.205,1.42,1,true,26,0);
    swim(.06,.32,.69,1,true,26,1);
    swim(.78,.105,.77,-1,false,53,2);
    swim(.91,.163,.54,-1,false,53,3);
    swim(.48,.39,.66,1,false,64,5);
    for(let i=0;i<3;i++){
      const x=w*([.085,.93,.16][i]+.046*sin(t*.31+i)),y=h*([.38,.49,.61][i]+.047*cos(t*.54+3*i));
      const size=scale*[.98,.81,.61][i];
      c.globalAlpha=question?.33:.92;
      jelly(x,y,size,t*2+i*3,['#ff92da','#6ff9ff','#cb98ff'][i]);
      targets.unshift({x,y,r:42*size,species:'méduse'});
    }
    c.globalAlpha=1;
    for(let i=0;i<20;i++){
      const k=i%4,dir=k%2?1:-1;
      const x=wrap(w*(k*.24)+i*scale*12+dir*t*(39+k*7)*scale-scroll*.11,w+90)-45;
      fish(x,h*([.44,.78,.85,.365][k])+scale*(sin(i*68)*31+13*sin(t+i)),scale*(.48+.16*(i%3)),k,dir,t*6+i);
    }
    const mx=w*(portrait?.36+.095*sin(t*.45):.392+.047*sin(t*.36));
    const my=h*((portrait?.645:.35)+.038*sin(t*.83));
    const ms=Math.min(w/540,h/760);
    c.globalAlpha=question?.64:1;
    mermaid(mx,my,ms,t,glow>0);
    c.globalAlpha=1;
    targets.unshift({x:mx-21*ms,y:my,r:72*ms,species:'sirène'});
    if(!question){
      const size=palaceScale;
      targets.push({x:cx,y:base-193*size,r:76*size,species:'Atlantide'});
      if(glow>0){
        // A ribbon of pearls travels from the wand to the palace window.
        const u=1-glow/1.6;
        for(let i=0;i<16;i++){
          const p=u*1.5-i*.029;
          if(p<0||p>1)continue;
          const x=(mx+ms*45)*(1-p)+cx*p;
          const y=(my-ms*38)*(1-p)+(base-193*size)*p-h*.15*sin(PI*p);
          halo(x,y,17*scale,'#ffd392bd');star(x,y,(7-i*.34)*scale);
        }
        if(u>.65)halo(cx,base-193*size,1+100*size*sin(PI*(u-.65)/.35),'#ffffbeef');
      }
    }
    const gardenHeight=Math.min(h*.387,w*.58);
    layer(gardenHeight,.53,question?.69:1);
    if(question)spell=null;
    if(!question){
      // A foreground shoal and a visiting turtle swim over, rather than behind, the coral.
      const unit=Math.min(w/560,h/720);
      const tx=wrap(w*.32+90*unit+t*30*unit-scroll*.2,w+180*unit)-90*unit;
      const ty=h*.814+unit*13*sin(t*.71);
      turtle(tx,ty,unit,t);
      targets.unshift({x:tx,y:ty,r:49*unit,species:'tortue'});
      for(let i=0;i<6;i++){
        const x=wrap(w*.71-i*56*unit-t*44*unit-scroll*.28,w+90)-45;
        fish(x,h*.78+unit*(28*cos(i*2.6)+11*sin(i+t)),unit*(.59+.13*(i%3)),i%2+1,-1,t*5+i);
      }
    }
    const sx=w*(.735+.07*cos(scroll*.002)),sy=h-gardenHeight*.165;
    const pearlSize=Math.min(w/602,h/693);
    if(!question){
      shell(sx,sy,pearlSize,t,glow?sin(PI*glow/1.6):0);
      targets.unshift({x:sx,y:sy-15*pearlSize,r:54*pearlSize,species:'perle'});
      if(spell){
        spell.left=Math.max(0,spell.left-dt);
        magic(spell.x,spell.y,t,spell.left,scale);
        if(!spell.left)spell=null;
      }
    }
    // Air escapes in loose clusters from three vents in the coral.
    for(let i=0;i<30;i++){
      const p=wrap(i*.371-t*(.069+.004*(i%4)),1);
      const x=w*wrap([.084,.57,.928][i%3]+.013*sin(t*1.7+i)+.021*sin(i*8)-scroll*.00008,1);
      const y=h*p,r=scale*(3+i%6);
      c.globalAlpha=Math.min(1,p*8,(1-p)*9)*(question?.42:.82);
      oval(x,y,r,r,'#adffff1f');
      c.strokeStyle='#c8ffffae';c.lineWidth=1.1;c.stroke();
      oval(x-r*.35,y-r*.44,r*.29,r*.15,'white',-.62);
    }
    c.globalAlpha=1;
    glow=Math.max(0,glow-dt);
    for(let i=0;i<64;i++){
      const x=w*wrap(i*.618+sin(t+i)*.008,1),y=h*wrap(i*.347-t*(.022+.006*(i%5)),1);
      const r=scale*(1+i%5);
      if(i%3===0){c.beginPath();c.arc(x,y,r,0,PI*2);c.strokeStyle='#cfffff80';c.stroke();}
      oval(x-r*.35,y-r*.35,r*.29,r*.29,glow?'#fff5b4':'#dcffffb0');
    }
  }
  const cheer=()=>{
    if(!reduced)glow=1.6;
  };
  return {draw,companionGap:168,companionLane:-8,
    lightCast(el,svg,uni,pal){
      svg.setAttribute('aria-label','Paillette dans sa bulle et Perle explorent le palais de l’Atlantide.');
      onTrail=reefFriends(el,uni,pal);
      onTrail(0);
    },
    dressFork({el,svg,hero,duck,paths,deco,layout,doors}){
      pearlDoors(el,doors);
      svg.style.background='transparent';
      svg.querySelector('.fork-distance').setAttribute('display','none');
      svg.querySelector('.fork-ground').setAttribute('opacity','.12');
      paths.setAttribute('opacity','.58');
      deco.setAttribute('display','none');
      const side=Math.sign(duck.x-hero.x);
      const space=(side>0?layout.w-hero.x:hero.x)/hero.s;
      const gap=Math.min(166,space-51);
      duck.x=hero.x+side*hero.s*gap;
      // On phones, skim the lower arc instead of swimming beyond the screen.
      if(gap<155){
        duck.s*=.82;
        duck.y=hero.y+hero.s*(Math.sqrt(156**2-gap**2)-44);
      }
      atDoors=reefFriends(el,hero,duck,true);
      atDoors(time);
    },cheer,destroy(){canvas.remove();},
    fauna:{species:REEF_SPECIES,
      update(){},destroy(){},wave:cheer,cheer,guests:()=>[],targets:()=>targets.map(({x,y,r,species})=>({x:x-r,y:y-r*.45,width:r*2,height:r*.9,species})),
      poke(x,y){
        const hit=targets.find(a=>Math.hypot(a.x-x,a.y-y)<a.r);
        if(hit&&!reduced){cheer();spell={x,y,left:2.5};}
        return hit?.species;
      }
    }
  };
}

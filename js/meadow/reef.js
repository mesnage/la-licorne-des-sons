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
  // Draw branching fans, tube sponges and ribbons once into a looping strip.
  function garden(layer) {
    const tile=document.createElement('canvas');
    tile.width=1440; tile.height=410;
    const g=tile.getContext('2d');
    let seed=127+layer;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    g.lineCap='round';
    function branch(len,n) {
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-len*.18,-len*.55,0,-len);
      g.lineWidth=n*n*.64+2;g.stroke();g.translate(0,-len);
      if(!n){g.fillStyle='#ffefbc';g.beginPath();g.arc(0,0,2,0,7);g.fill();return;}
      for(const a of [-1,1]){
        g.save();g.rotate(a*(.26+rand()*.45));branch(len*(.61+rand()*.32),n-1);g.restore();
      }
    }
    for(let i=0;i<36;i++){
      const x=i*40,y=265+55*sin(i*PI/6)+35*cos(i*PI/9)+rand()*38;
      for(const off of [0,x<720?1440:-1440]){
        g.save();g.translate(x+off,y);
        const rock=g.createLinearGradient(0,-48,0,110);
        rock.addColorStop(0,layer?'#33b5ae':'#157697');rock.addColorStop(1,'#062b55');
        g.fillStyle=rock;g.beginPath();g.ellipse(0,78,77,91,.18*sin(i),0,7);g.fill();
        if(i%3===0){
          g.strokeStyle=layer?['#ff6375','#f7a154','#c280ec','#fb827e'][i%4]:'#2991a6';
          branch(28+rand()*20,4);
        }else if(i%3===1){
          for(let j=-3;j<=3;j++){
            const l=40+rand()*88;
            g.fillStyle=j%2?'#24b79d':'#62dec0';
            g.beginPath();g.moveTo(0,0);g.bezierCurveTo(j*5,-28,j*25-22,-l*.66,j*14,-l);
            g.quadraticCurveTo(j*17,-l*.43,0,0);g.fill();
          }
        }else for(let j=-2;j<=2;j++){
          g.save();g.translate(j*14,0);g.rotate(j*.19);
          const l=24+rand()*44;
          g.fillStyle=layer?'#a565c8':'#216e98';g.fillRect(-9,-l,18,l+4);
          for(const [w,col] of [[11,'#ffb0ca'],[7,'#693b91']]){
            g.fillStyle=col;g.beginPath();g.ellipse(0,-l,w,w*.52,0,0,7);g.fill();
          }
          g.restore();
        }
        g.restore();
      }
    }
    return tile;
  }
  const reefs=[garden(0),garden(1)];
  const city=palace(), {halo,star,mermaid}=seaMagic(c,path,oval,shade);
  let onTrail,atDoors;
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
    if(whale)for(let i=0;i<17;i++)oval(-59+i*6,-12+sin(i*1.8)*6,1+i%3,.9,'#a4e7fd70');
    c.save();c.translate(18,9);c.rotate(sin(phase-.9)*.21);
    path(whale?'M0 0 C-13 25 -63 58 -75 46 Q-54 7 -8 -4':'M-14 -7 Q-31 13 -39 31 Q-14 28 1 1',shade(-3,45,back,'#4e95bf','#abe2ee'));
    c.restore();
    const eye=whale?39:58;
    oval(eye,-2,5,5,'#122844');oval(eye+1,-4,1.9,1.9,'white');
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
    if(!reduced)time+=dt*(question ? .48 : 1);
    const t=time, scale=Math.min(w/680,h/680,1.6);
    c.setTransform(ratio,0,0,ratio,0,0);
    c.fillStyle=shade(0,h,'#8ff5ee','#16b4d2','#087eb0','#095688','#092f62');
    c.fillRect(0,0,w,h);
    (question ? atDoors : onTrail)?.(t);
    c.globalAlpha=.46+.33*sin(t*.27);
    c.fillStyle=shade(0,h,'#ffded7','#4e9cd8','#5143b4','#282469');
    c.fillRect(0,0,w,h);
    c.globalAlpha=1;
    halo(w*(.48+.38*sin(t*.18)),0,h*.79,'#fffebe99');
    for(let i=0;i<18;i++){
      const x=(i*.081-.09)*w+sin(t*.35+i)*w*.024, width=w*(.014+.052*(1+sin(i*27)));
      c.globalAlpha=.62+.37*sin(t*.6+i);
      c.fillStyle=shade(0,h*.79,i%3?'#eeffeb55':'#ffcefc55','#b5ffff00');
      c.beginPath();c.moveTo(x,0);c.lineTo(x+width,0);c.lineTo(x+width*2-w*.18,h*.79);c.lineTo(x-width-w*.18,h*.79);c.fill();
    }
    c.globalAlpha=1;
    for(let i=0;i<96;i++)oval(w*wrap(i*.618+sin(i+t)*.013,1),h*.066*(1+sin(i*33+t*.55))*.5,w*.034,1.2,'#eeffff66',.035*cos(i+t));
    function layer(n,height,shift) {
      const width=height*1440/410;
      c.globalAlpha=n?1:.48;
      for(let x=-wrap(scroll*shift,width);x<w;x+=width)c.drawImage(reefs[n],x,h-height,width+.5,height);
      c.globalAlpha=1;
    }
    const portrait=w<h, palaceScale=Math.min(w/930,h/745);
    const cx=w*(portrait?.69:.77)-sin(scroll*.00048)*w*.05;
    const base=h*(portrait?.413:.615);
    c.save();c.translate(cx,base);c.scale(palaceScale,palaceScale);
    c.globalAlpha=question?.45:.92;
    halo(0,-195,300,'#8effffd9');
    c.drawImage(city,-270,-420,540,420);
    for(const [x,y] of [[0,-389],[-133,-311],[133,-311],[0,-105]]){
      const size=glow?22:9+4*sin(t*1.6+x);
      halo(x,y,4*size,'#ffea99cc');star(x,y,size);
    }
    c.restore();
    layer(0,h*.73,.14);
    targets=[];
    function swim(start,lane,s,dir,whale,speed,phase,alpha=1) {
      const z=scale*s,margin=165*z,cycle=w+2*margin;
      const x=wrap(w*start+margin+dir*t*speed*scale-scroll*.045,cycle)-margin;
      const y=h*(lane+.033*sin(t*.54+phase));
      mammal(x,y,z,dir,whale,t*(whale?1.36:2.7)+phase,alpha);
      targets.push({x,y,r:90*z,species:whale?'baleine':'dauphin'});
    }
    swim(.92,.33,.79,-1,true,19,3,.54);
    swim(.24,.205,1.42,1,true,26,0);
    swim(.06,.32,.69,1,true,26,1);
    swim(.78,.117,.77,-1,false,53,2);
    swim(.91,.208,.54,-1,false,53,3);
    swim(.48,.39,.66,1,false,64,5);
    for(let i=0;i<32;i++){
      const k=i%4,dir=k%2?1:-1;
      const x=wrap(w*(k*.24)+i*scale*12+dir*t*(39+k*7)*scale-scroll*.11,w+90)-45;
      fish(x,h*(.42+.107*k)+scale*(sin(i*68)*31+13*sin(t+i)),scale*(.48+.16*(i%3)),k,dir,t*6+i);
    }
    const mx=w*(portrait?.36+.095*sin(t*.45):.535+.065*sin(t*.36));
    const my=h*((portrait?.645:.35)+.038*sin(t*.83));
    const ms=Math.min(w/540,h/760);
    c.globalAlpha=question?.64:1;
    mermaid(mx,my,ms,t,glow>0);
    c.globalAlpha=1;
    targets.unshift({x:mx-21*ms,y:my,r:72*ms,species:'sirène'});
    layer(1,Math.min(h*.54,w*.74),.5);
    // Soft foreground sand and luminous pebbles cover the roots of the reef.
    c.fillStyle=shade(h*.88,h,'#276e91','#0d4061');
    c.beginPath();c.moveTo(0,h);
    for(let x=0;x<=w+10;x+=10)c.lineTo(x,h*(.956+.019*sin((x+scroll*.64)/89)+.009*cos((x+scroll*.64)/39)));
    c.lineTo(w,h);c.fill();
    for(let i=0;i<80;i++)oval(w*wrap(i*.618-scroll*.64/w,1),h*(.982+.014*sin(i*51)),scale*(2+i%4),1.6*scale,'#83decd66');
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
  const cheer=()=>{glow=1.6;};
  return {draw,companionGap:168,companionLane:-8,
    lightCast(el,svg,uni,pal){
      svg.setAttribute('aria-label','Paillette dans sa bulle et Perle explorent le palais de l’Atlantide.');
      onTrail=reefFriends(el,uni,pal);
      onTrail(0);
    },
    dressFork({el,svg,hero,duck,paths,deco,layout}){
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
      poke(x,y){const hit=targets.find(a=>Math.hypot(a.x-x,a.y-y)<a.r);if(hit)cheer();return hit?.species;}}};
}

const {sin,cos,PI}=Math;
const wrap=(x,w)=>((x%w)+w)%w;
const red='#b71c40', gold='#ffcf61', ink='#282746', pine='#09505a';

function brushes(c) {
  function dot(x,y,r,color) {
    c.fillStyle=color;
    c.beginPath(); c.arc(x,y,r,0,2*PI); c.fill();
  }
  function box(x,y,w,h,color) {
    c.fillStyle=color;
    c.fillRect(x,y,w,h);
  }
  function light(x,y,r,color='#ffb331') {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#fffdda'); g.addColorStop(.21,color+'bc'); g.addColorStop(1,color+'00');
    dot(x,y,r,g);
  }
  function gift(x,y,s,color) {
    box(x,y,s,s,color);
    box(x,y+s*.2,s,s*.1,'#46164255');
    box(x-1,y,s+2,s*.2,color);
    box(x+s*.4,y,s*.2,s,gold);
    for(const d of [-1,1]){
      const a=x+s*(.5+d*.17);
      dot(a,y-s*.08,s*.16,gold);
      dot(a,y-s*.08,s*.08,'#b55423');
    }
  }
  return {dot,box,light,gift};
}

// Locations in the painting's native 1536 × 1024 coordinates.
function villageLights(c,{light,dot},t,glow) {
  c.save();
  c.globalCompositeOperation='lighter';
  for(const [x,y] of [[43,278],[268,277],[544,355],[1040,270],[1270,354]]) {
    for(let i=0;i<8;i++){
      const a=wrap(t*.28+i/8,1);
      dot(x+a*(28+15*sin(t+x+a*4)),y-92*a,5+14*a,'rgba(172,207,255,'+.09*(1-a)+')');
    }
  }
  for(const [x,y] of [[163,491],[352,472],[562,512],[906,508],[1096,488],[1454,505]])
    light(x,y,44+8*sin(t*2+x)+glow*20,'#ff8021');
  for(let i=0;i<30;i++){
    const row=Math.floor(i/6), a=i%6-2.5;
    light(741+a*(13+6*row),310+row*47-2*a*a,5+4*sin(3*t-i)+glow*9,i%2?gold:'#aafffe');
  }
  light(741,235,48+12*sin(2*t)+glow*60);
  for(let i=0;i<32;i++)
    light(i*47+13,20+i*83%157,3+2.6*sin(i+2*t),'#bbfaff');
  const p=wrap(t+1,9)/1.8;
  if(p<1) {
    c.globalAlpha=sin(p*PI);
    for(let i=0;i<90;i++) dot(1100-780*p+1.4*i,15+175*p-i*.35,.026*(90-i),'#fff8dd88');
    light(1100-780*p,15+175*p,17);
  }
  c.restore();
}

// The toy railway runs behind the walking path. Wheel rotation follows distance.
function train(c,{dot,box,gift,light},w,y,s,t,scroll) {
  c.save();
  c.translate(0,y); c.scale(s,s);
  const distance=t*55, offset=scroll*.18;
  const x=wrap(distance-offset+w/s*.76,w/s+510)-100;
  for(let i=wrap(-offset,21)-21;i<w/s;i+=21) box(i,0,10,5,'#74698b');
  box(0,-2,w/s,3,'#49395a'); box(0,-3,w/s,1,'#ffedcd');
  c.translate(x,0);
  for(let i=0;i<9;i++){
    const p=wrap(t*.64+i/9,1);
    dot(21-67*p,-51-45*p+4*sin(p*6+t),4+10*p,'rgba(255,251,242,'+.72*(1-p)+')');
  }
  for(let i=0;i<4;i++){
    c.save(); c.translate(-83*i,0);
    box(-40,-20,80,7,ink);
    box(-37,-24,74,7,gold);
    if(i){
      gift(-29,-50,28,i===2?pine:red); gift(2,-44,22,i===2?red:'#5648ac');
      box(-36,-31,72,11,i%2?pine:red);
      for(let j=-2;j<=2;j++) dot(j*13,-26,2,gold);
    }else{
      box(-35,-62,36,39,red); box(-39,-66,44,7,ink);
      box(-39,-69,44,4,'#fff9ec');
      box(-29,-54,23,20,gold); box(-19,-54,3,20,red);
      box(14,-54,13,16,ink); box(10,-56,21,5,red);
      box(0,-43,34,19,pine); box(1,-40,32,3,'#22aaa1');
      box(27,-43,4,19,gold); light(36,-31,25);
    }
    for(const a of [-23,21]){
      dot(a,-13,11,ink); dot(a,-13,8,red); dot(a,-13,4,gold);
      dot(a+6*cos(distance/11),-13+6*sin(distance/11),1.7,'white');
    }
    c.restore();
  }
  c.restore();
}

function snowbank(c,{dot,box},w,h,t,scroll) {
  c.save();
  c.translate(0,h*.85);
  const s=h/800;
  c.scale(s,s);
  const origin=wrap(90-scroll*.4,500);
  for(const [dy,color] of [[-5,'#c7ddff'],[0,'#f6fbff']]){
    c.fillStyle=color;
    c.beginPath(); c.moveTo(0,130);
    for(let x=0;x<w/s+10;x+=9)c.lineTo(x,dy-22-20*cos((x-origin)*PI/250));
    c.lineTo(w/s,130); c.fill();
  }
  for(let x=origin-500;x<w/s+100;x+=500){
    c.save(); c.translate(x,0);
    for(let i=0;i<13;i++)dot(70+26*i,25+13*sin(i*.7)+7*(i%2),4,'#c7d7fa');
    dot(0,-29,36,'#c3d6fd'); dot(-3,-32,34,'white');
    dot(-2,-80,25,'white');
    for(const a of [-12,6])dot(a,-82,3,ink);
    for(const b of [-37,-23])dot(0,b,4,ink);
    box(-25,-62,48,9,red); box(9,-58,10,26,red);
    box(-32,-102,60,8,ink); box(-21,-128,38,28,ink);
    box(-21,-110,38,8,red);
    c.fillStyle='#f67a22'; c.beginPath(); c.moveTo(-2,-79);
    c.lineTo(-23,-73); c.lineTo(-2,-71); c.fill();
    c.translate(25,-46); c.rotate(.65+.25*sin(3*t));
    box(-2,-40,5,45,'#694137'); dot(0,-40,10,red);
    c.restore();
  }
  c.restore();
}

// A narrow transparent canvas in front of the actors keeps the snowy verge separate.
function verge(c,{box,dot,light,gift},w,h,t,scroll) {
  c.clearRect(0,0,w,h);
  c.save(); c.translate(0,h); c.scale(h/126,h/126);
  for(let x=wrap(-scroll*.65,680)-680;x<w*126/h+130;x+=680){
    c.save(); c.translate(x,0);
    for(let i=0;i<13;i++) dot(i*57,48+14*sin(i),73,'#e7f2ff');
    gift(370,-52,42,red); gift(412,-42,33,'#276572');
    box(-5,-73,10,58,ink);
    box(-19,-94,38,47,ink);
    box(-15,-90,30,39,gold);
    box(-2,-90,4,39,ink);
    box(-24,-98,48,7,pine);
    dot(0,-99,14,ink); dot(0,-111,5,gold);
    for(let i=-2;i<=2;i++) dot(i*8,-100+Math.abs(i)*2,6,'#eff6ff');
    light(0,-70,48+4*sin(t*4));
    for(let i=0;i<36;i++){
      const a=i*19,y=-7+12*sin(i*.36);
      if(i%6===2){
        c.save(); c.translate(a,y); c.rotate(.06*sin(t+i));
        for(const d of [-1,1]){
          c.save(); c.scale(d,1);
          for(let j=0;j<7;j++){
            c.fillStyle=j%2?'#187564':pine;
            c.beginPath(); c.ellipse(j*4,-36+j*3,4,14,-.38-j*.13,0,2*PI); c.fill();
          }
          c.restore();
        }
        c.restore();
      }
      dot(a,y,19,pine); dot(a,y-7,13,'#17716b');
      if(i%3===0) {
        dot(a,y-11,7,i%2?red:gold); dot(a-2,y-14,2,'#fff');
      }else dot(a,y-15,9,'#ebf7ff');
    }
    c.restore();
  }
  c.restore();
}

function layer(view,before) {
  const canvas=document.createElement('canvas');
  canvas.style.cssText='position:absolute;inset:auto 0 0;width:100%;pointer-events:none';
  canvas.setAttribute('aria-hidden','true');
  view.insertBefore(canvas,before);
  const c=canvas.getContext('2d');
  return {canvas,c,paint:brushes(c),resize(w,h,dpr){
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(canvas.width===width && canvas.height===height)return;
    canvas.width=width; canvas.height=height;
    canvas.style.height=h+'px';
    c.setTransform(dpr,0,0,dpr,0,0);
  }};
}

// Keep the three eaves identical so a decoration cannot suggest an answer.
function dressFork({el,doors}) {
  for(const {g,dw,dh} of doors){
    const trim=el('g',{transform:`translate(0 ${-dh*1.07}) scale(${dw/118})`,'pointer-events':'none'},g);
    for(let i=-9;i<=9;i++){
      const cx=i*7,cy=6-9*(i/9)**2;
      el('circle',{cx,cy,r:6,fill:i%2?pine:'#20705b'},trim);
      el('circle',{cx,cy:cy+2,r:2.6,fill:i%3?gold:red},trim);
    }
    el('circle',{cy:-11,r:12,fill:'none',stroke:pine,'stroke-width':7},trim);
    el('path',{d:'M0 0L-11 -6V6L0 0L11 6V-6Z',fill:red},trim);
    el('circle',{r:3,fill:gold},trim);
  }
}

export async function createNoel(view,reduced) {
  const village=new Image();
  village.src=new URL('../../assets/storybook/noel.jpg',import.meta.url).href;
  await village.decode();
  const back=layer(view,document.getElementById('worldA'));
  back.canvas.className='pixi-landscape';
  const front=layer(view,document.getElementById('dusk'));
  const {c,paint}=back;
  let time=0,glow=0,last;
  function draw({dt,scroll,question}) {
    const w=view.clientWidth,h=view.clientHeight;
    if(!w||!h)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    if(reduced){
      const pose=[w,h,dpr,scroll,question].join('/');
      if(last===pose)return;
      last=pose;
    }
    if(!reduced)time+=dt;
    glow=Math.max(0,glow-dt);
    const strip=Math.min(h*.16,w*.21,152);
    back.resize(w,h,dpr);
    if(front.canvas.hidden!==question)front.canvas.hidden=question;
    const tall=h>w*1.2;
    const span=Math.max(w*1.12,h*(tall?1.06:1.5));
    const x=(w-span)*(.5-.5*cos(scroll/2100+1.25));
    const y=tall?0:(h-span/1.5)*.51;
    if(tall)c.drawImage(village,0,770,1536,250,0,h*.66,w,h*.34);
    c.save(); c.translate(x,y); c.scale(span/1536,span/1536);
    c.drawImage(village,0,0);
    villageLights(c,paint,time,glow);
    c.restore();
    if(!question){
      train(c,paint,w,y+span*.405,Math.min(w/700,h/690),time,scroll);
      if(tall)snowbank(c,paint,w,h,time,scroll);
      front.resize(w,strip,dpr);
      verge(front.c,front.paint,w,strip,time,scroll);
    }
    if(reduced)return;
    for(let i=0;i<96;i++){
      const depth=i%4+1;
      const left=wrap(i*.618*w+24*sin(time+i)-scroll*.045*depth,w);
      const top=wrap(i*.327*h+time*(10+depth*7),h);
      paint.dot(left,top,.55*depth,glow?'#ffeda0':['#ffffff66','#ffffff99','#ffffffcc','#fff'][depth-1]);
    }
  }
  return {draw,dressFork,cheer(){if(!reduced)glow=1.2;},destroy(){back.canvas.remove();front.canvas.remove();}};
}

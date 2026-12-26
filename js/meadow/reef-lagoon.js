const {sin,cos,PI}=Math;

export function lagoon(c,{oval,path,shade,halo,star}){
  // The contraction of the bell leads the tentacles, with a longer delay at the tips.
  function jelly(x,y,size,t,hue){
    c.save();c.translate(x,y);c.scale(size,size);
    const pulse=sin(t),r=30+4*pulse;
    halo(0,0,72,hue+'78');
    for(let i=-3;i<=3;i++){
      const len=51+16*cos(i*4);
      c.beginPath();c.moveTo(i*7,0);
      for(let j=1;j<=16;j++){
        const f=j/16;
        c.lineTo(i*7+f*(12*sin(t-6*f+i*.6)-7)+2*sin(17*f+t),len*f+3*sin(t-4*f));
      }
      c.lineWidth=i%2?1.1:3.3;
      c.strokeStyle=shade(0,68,'#fff5ff',hue+'c1',hue+'00');c.stroke();
    }
    c.scale(r/30,1-.13*pulse);
    oval(0,2,29,8,hue+'b4');
    path('M-30 3 C-32 -40 32 -40 30 3 Q25 10 20 4 Q14 11 10 5 Q5 12 0 5 Q-5 12 -10 5 Q-15 11 -20 4 Q-25 10 -30 3Z',
      shade(-29,8,'#fffefa',hue+'cc','#724baf77','#f8e9ffbb'),'#fffaffca',1.3);
    for(let i=-2;i<=2;i++){
      path(`M0 -27 Q${i*11} -22 ${i*10} 4`,null,'#ffffff82',1.1);
      oval(i*10,5,1.9,1.9,'#fffae3');
    }
    oval(-12,-19,7,2.4,'#ffffffbc',-.63);
    for(let i=-1;i<=1;i++)oval(11+i*5,-13-i*4,1.6,1.6,'#ffe9bd');
    c.restore();
  }

  function shell(x,y,s,t,open){
    c.save();c.translate(x,y);c.scale(s,s);
    oval(0,12,60,10,'#07213fa6');
    c.save();c.scale(1,.65+.34*open+.05*cos(t));
    for(let i=-4;i<=4;i++){
      c.save();c.rotate(i*.28);
      path('M0 0 C-8 -16 -22 -64 0 -66 C22 -64 8 -16 0 0Z',
        shade(-66,0,'#fff3c8','#ff8aaf','#aa438a','#532674'),'#ffcfa9',1.5);
      path('M0 -5 Q-7 -40 0 -61',null,'#fff6dd9c',2);
      c.restore();
    }
    c.restore();
    oval(0,0,53,14,'#ffdbc1');oval(0,0,48,11,'#842d78');
    const py=-16-26*open+sin(t*1.6)*2;
    halo(0,py,42+open*40,'#ffdf84f9');
    const pearl=c.createRadialGradient(-5,py-7,1,1,py,19);
    ['#ffffff','#fff8de','#ffc2ed','#96e9ff','#9564c3'].forEach((a,i)=>pearl.addColorStop(i*.25,a));
    oval(0,py,17,17,pearl);star(-9,py-11,4+sin(t*2.7)*2);
    path('M-53 0 Q0 25 53 0 Q35 27 0 25 Q-35 27 -53 0Z',
      shade(0,25,'#ffa995','#d55495','#502c7e'),'#ffe4ae',2);
    for(let i=-5;i<=5;i++)oval(i*8,15-i*i*.32,1.9,2,'#ffe9aa');
    c.restore();
  }
  function magic(x,y,t,left,scale){
    const p=1-left/2.5;
    c.save();c.translate(x,y);c.scale(scale,scale);
    c.globalAlpha=Math.min(1,left*1.8);
    for(let i=0;i<24;i++){
      const angle=i*2.4+p*1.1,r=(30+i%7*11)*Math.sqrt(p);
      const dx=cos(angle)*r,dy=sin(angle)*r*.73-140*p;
      halo(dx,dy,13,i%2?'#ffbf6eb0':'#7efcffbf');
      star(dx,dy,2.7+1.6*sin(i+t*4));
    }
    c.restore();
  }
  function turtle(x,y,s,t){
    c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.07+.10*sin(t*1.6));
    function paddle(x,y,angle,len){
      c.save();c.translate(x,y);c.rotate(angle);c.scale(len,len);
      path('M-3 -7 Q-35 3 -32 36 Q-5 23 6 3Z',shade(0,32,'#1fac91','#8bffbb'),'#114863',2);
      for(let j=0;j<4;j++)oval(-7-j*6,5+j*7,4-j*.42,3-j*.25,'#1d827a',-.7);
      c.restore();
    }
    paddle(21,-2,-2.36+.55*sin(t*2.7),.97);
    paddle(-33,0,.51+.38*sin(t*2.7),.63);
    path('M-46 6 Q-25 -47 13 -25 Q28 -19 33 4 Q3 25 -46 6Z',shade(-30,16,'#ceff9b','#25a788','#176c77','#ffe797'),'#16395f',2);
    for(const [x,y,a] of [[-25,-9,-.51],[-7,-16,0],[12,-12,.34]]){
      c.save();c.translate(x,y);c.rotate(a);
      path('M-9 -5 L-1 -10 L9 -6 L10 3 L2 9 L-9 5Z','#24886d','#cdf9a6',1.45);
      path('M-5 -3 L-1 -5 L5 -3 L2 4 L-5 2Z','#58c281');c.restore();
    }
    path('M-45 3 Q-7 11 28 1 Q26 16 -14 15 Q-39 14 -45 3','#ffdf94','#fff6c1',1.4);
    path('M17 3 Q28 -2 31 -14 C41 -38 73 -15 59 0 Q54 8 39 5 L26 11Z',shade(-27,8,'#b4ff9d','#4acd94','#f7f5a7'),'#12616e',1.6);
    for(let i=0;i<5;i++)oval(32+i*2,-9-i*2.6,2.1,1.3,'#298b76');
    oval(48,-11,6,6,'#133b53');oval(50,-13,2.2,2.2,'#fff');
    path('M49 -1 Q54 2 60 -3',null,'#214554',1.6);
    paddle(18,6,.45+.86*sin(t*2.7+.3),1.08);c.restore();
  }
  return {jelly,shell,magic,turtle};
}

// Mother-of-pearl, fluted gold and a scallop crest. All detail stays on the
// frame so the exercise labels and the swinging door leaf remain unobstructed.
export function pearlDoors(el,doors){
  for(const {g,dh,dw,fr} of doors){
    const k=dw/120,b=dh-dw/2;
    const frame=el('g',{'pointer-events':'none'},g);
    const draw=(d,fill,stroke,width)=>el('path',{d,fill,stroke,'stroke-width':width},frame);
    const r=(fr+dw/2)/2;
    const arch=`M${-r} 0 V${-b} A${r} ${r} 0 0 1 ${r} ${-b} V0`;
    for(const [color,width] of [['#093b6c',14],['#ffe295',12],['#318ba2',9],['#78d2d3',5]])
      draw(arch,'none',color,width*k);
    for(let i=0;i<=16;i++){
      const a=i/16*PI;
      el('circle',{cx:r*cos(a),cy:-b-r*sin(a),r:k*(i%2?2:3.8),fill:i%2?'#fff5bb':'#fffbe6',stroke:'#c89b64','stroke-width':.85*k},frame);
    }
    for(const side of [-1,1]){
      const foot=el('g',{transform:`translate(${side*r} 0) scale(${side*k} ${k})`},frame);
      for(let i=0;i<5;i++){
        el('path',{transform:`rotate(${i*24-40})`,d:'M0 0 Q-11 -18 0 -31 Q11 -18 0 0',fill:i%2?'#79f5cd':'#31b5be',stroke:'#175990','stroke-width':1},foot);
      }
      el('circle',{cy:-5,r:8,fill:'#fff5ca',stroke:'#d98861','stroke-width':2},foot);
      for(let i=1;i<=3;i++){
        const y=-b*i/4,x=side*r;
        draw(`M${x} ${y-7*k}l${5*k} ${7*k}l${-5*k} ${7*k}l${-5*k} ${-7*k}Z`,'#bafdf8','#fbe197',1.6*k);
      }
    }
    const crown=el('g',{transform:`translate(0 ${-dh+8*k}) scale(${k})`},frame);
    for(let i=-3;i<=3;i++)el('path',{transform:`rotate(${i*20})`,d:'M0 0 Q-14 -24 0 -28 Q14 -24 0 0Z',fill:i%2?'#ffb3af':'#ff868c',stroke:'#fff2b0','stroke-width':1.4},crown);
    el('circle',{r:8,fill:'#fffbe5',stroke:'#f4ba60','stroke-width':2.2},crown);
  }
}

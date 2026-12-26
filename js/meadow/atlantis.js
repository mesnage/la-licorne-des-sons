// Paint the architecture once. Only the light around its pearls changes each frame.
export function palace() {
  const tile=document.createElement('canvas');
  tile.width=1920; tile.height=840;
  const g=tile.getContext('2d');
  g.scale(2,2);g.translate(480,0);
  const gold='#ffe7a0';
  function paint(d,fill,line,width=2){
    const p=new window.Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p);}
    if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke(p);}
  }
  function enamel(r,...colors){
    const a=g.createLinearGradient(-r,0,r,0);
    colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));
    return a;
  }
  function tower(x,y,r,roof){
    g.save();g.translate(x,y);g.scale(r/32,r/32);
    g.fillStyle=enamel(32,'#559bbd','#d5fff3','#78c8d6','#5366ac','#324884');
    g.fillRect(-32,0,64,600);
    paint('M-39 1 C-39 -38 -10 -34 0 -81 C9 -36 38 -37 39 1Z',
      enamel(38,'#324c91','#92f7fa',roof,'#48357d'),gold);
    for(const a of [-1,1]){
      g.save();g.scale(a,1);
      paint('M0 -77 C0 -43 21 -31 20 0 M0 -70 V0',null,'#ffecaa',1.4);
      paint('M25 14 V145 M29 14 V145',null,'#ceffff',2);
      g.restore();
    }
    paint('M0 -101 L5 -90 L0 -79 L-5 -90Z','#fffad1',gold);
    for(const dy of [0,70,140]){
      g.save();g.translate(0,dy);
      paint('M-38 0 H38 L32 10 H-32Z','#407bb6',gold);
      for(const mid of [-18,0,18]){
        g.save();g.translate(mid,mid?9:0);
        paint('M-5 49 V27 Q-5 22 0 17 Q5 22 5 27 V49Z','#324686','#e0fff8',1.4);
        paint('M-3 47 V29 Q-3 25 0 22 Q3 25 3 29 V47Z','#ffdf8a');
        g.restore();
      }
      g.restore();
    }
    g.restore();
  }
  // The distant city is veiled by water behind the two suspended galleries.
  for(const side of [-1,1]){
    g.save();g.scale(side,1);
    g.globalAlpha=.31;
    for(const [x,y,r] of [[115,144,14],[161,183,17],[221,211,22],[250,193,12],[302,159,18],[335,200,20],[362,236,16],[408,242,22],[444,277,15]]){
      tower(x,y,r,'#6db5cd');
    }
    g.globalAlpha=1;
    for(const [x,y,r] of [[376,286,23],[315,249,21],[269,221,35]]){
      tower(x,y,r,'#6754b9');
    }
    // A chain of lit pointed arches sweeps down towards the outer harbour.
    for(let i=0;i<8;i++){
      g.save();g.translate(158+i*33,247+11*i);
      paint('M0 148 V0 L33 11 V148 H28 V47 Q28 31 16 21 Q5 27 5 43 V148Z',
        enamel(30,'#32568e','#87d9d4','#5066ab'),gold,1.3);
      paint('M0 6 L33 17 M0 0 V-12 Q14 8 33 -1 V11',null,gold,1.4);
      paint('M0 -19 Q8 -13 0 -7 Q-8 -13 0 -19','#fffacc',gold,1);
      g.restore();
    }
    tower(267,302,24,'#1eaeb7');
    tower(420,343,19,'#4396c1');
    g.restore();
  }
  // Fade the extremities into the ocean, keeping the central facade crisp.
  g.globalCompositeOperation='destination-in';
  g.fillStyle=enamel(480,'transparent','#ffffff85','white','white','white','#ffffff85','transparent');
  g.fillRect(-480,0,960,420);
  g.globalCompositeOperation='source-over';
  for(const s of [-1,1]){
    tower(s*202,280,18,'#2fbdbb');
    tower(s*62,166,23,'#8366db');
    tower(s*133,191,26,'#228eba');
  }
  tower(0,144,40,'#975acd');
  // Gold ribs and a suspended jewel crown the tallest dome.
  for(const side of [-1,1]){
    g.save();g.scale(side,1);
    paint('M0 14 Q9 40 49 67 Q23 58 0 34Z','#ffedaa63',gold,1.4);
    paint('M0 30 Q31 88 77 91 M0 30 Q27 106 88 103',null,gold,1.2);
    g.restore();
  }
  paint('M0 5 L8 21 L0 36 L-8 21Z','#fbfff0',gold,2);
  paint('M0 11 L4 21 L0 30 L-4 21Z','#58e2ed');
  for(const s of [-1,1]){
    tower(s*89,239,30,'#52bfc3');
    tower(s*171,272,23,'#9b69db');
  }
  g.fillStyle=enamel(185,'#334d8d','#77cacc','#b5f9ec','#6b80ba','#324579');
  g.fillRect(-188,287,376,115);
  for(let i=-6;i<=6;i++){
    g.save();g.translate(i*28,296);
    paint('M-10 90 V31 Q-10 12 0 5 Q10 12 10 31 V90','#275698',gold);
    paint('M-14 0 H14',null,gold,5);
    paint('M-7 83 V34 Q-7 19 0 13 Q7 19 7 34 V83Z',enamel(7,'#466cb5','#66e4e1','#43599c'));
    paint('M0 16 V32 M-4 36 L0 29 L4 36 L0 44Z','#fff2ab',gold,1.2);
    g.restore();
  }
  tower(0,244,51,'#267ac4');
  paint('M-47 405 V333 Q-47 297 0 270 Q47 297 47 333 V405Z','#3563a5',gold,5);
  paint('M-34 403 V333 Q-34 303 0 286 Q34 303 34 333 V403Z',enamel(34,'#66cee5','#fffbbe','#56c5ec'),gold);
  for(let i=0;i<6;i++){
    g.fillStyle=i%2?'#4981b0':'#b0eaea';g.fillRect(-58-i*5,369+i*7,116+i*10,8);
  }
  // A rose window of cut opal above the palace entrance.
  g.save();g.translate(0,227);
  for(let i=0;i<12;i++){
    g.rotate(Math.PI/6);
    paint('M0 0 Q-10 -12 0 -22 Q10 -12 0 0Z',i%2?'#58ebde':'#8865c4',gold,1.3);
  }
  paint('M0 -9 L8 0 L0 9 L-8 0Z','#fff7cb',gold);
  g.restore();
  g.globalCompositeOperation='destination-in';
  const fog=g.createLinearGradient(0,328,0,418);
  fog.addColorStop(0,'white');fog.addColorStop(1,'transparent');
  g.fillStyle=fog;g.fillRect(-480,0,960,420);
  return tile;
}

export function seaMagic(c, path, oval, shade) {
  function halo(x,y,r,color) {
    const light=c.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);light.addColorStop(1,'#b4fcff00');
    oval(x,y,r,r,light);
  }
  function star(x,y,r) {
    c.save();c.translate(x,y);c.scale(r,r);
    path('M0 -1.5 Q.12 -.1 1 0 Q.1 .1 0 1.5 Q-.12 .1 -1 0 Q-.12 -.1 0 -1.5','#fffbd6');
    c.restore();
  }
  function mermaid(x,y,s,t,cheering){
    const {sin,cos}=Math;
    c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.11+.08*sin(t*1.6));
    const skin='#f8b286',ink='#442854',gold='#ffdf86',foam='#a6fff1';
    const beat=sin(t*2.7),tip=beat*14;
    const silk=shade(-62,38,'#ffa9df','#a053bc','#583b9b');
    // Current sweeps the long curls behind her.
    c.save();c.rotate(.11*sin(t*1.8));
    path('M14 -35 C6 -88 -49 -72 -55 -36 C-62 -1 -91 -37 -106 -5 C-82 -20 -84 19 -52 10 Q-74 25 -90 12 C-86 50 -30 20 -21 3 L5 -3Z',silk);
    path('M-16 -57 C-55 -58 -40 -4 -89 -7 M-35 5 Q-54 21 -66 14',null,'#efa3ed',3);
    c.restore();
    // Flexible tail tapers into two independently pitched fins.
    c.save();c.translate(-74,41+tip);c.rotate(.55*cos(t*2.7));
    path('M5 0 C-17 -2 -32 -37 -52 -20 Q-42 9 -15 5 C-35 13 -25 36 -46 41 Q-8 47 5 0',shade(-23,35,'#d9fff2','#52e5d6','#8174ef'),foam,2);
    path('M-2 2 Q-19 0 -39 -16 M-4 4 Q-16 32 -34 36',null,foam,1.8);c.restore();
    path('M-15 6 C-30 52 -48 '+(26+tip)+' -77 '+(38+tip)+' Q-78 '+(43+tip)+' -68 '+(47+tip)+' C-29 64 19 47 13 8Z',shade(6,56,'#275eae','#15c7b5','#5152b3'),foam,1.5);
    for(let i=0;i<8;i++)oval(-4-i*5,23+10*sin(i*.27)+tip*i/12,2.4,1.5,i%2?foam:gold);
    path('M-9 -16 Q-26 -21 -33 1 L-47 9 Q-51 16 -41 15 Q-27 12 -23 5 L-10 -4',skin);
    path('M5 -17 Q16 -13 26 -18 L39 -29 Q46 -31 44 -22 Q28 1 6 -4Z',skin);
    path('M-9 -28 L-8 -18 L-19 -14 Q-12 -4 -18 13 Q-3 24 14 12 Q9 5 15 -7 L9 -17 L3 -20 L4 -29Z',shade(-20,17,'#ffe489','#fb6991','#bc4b99'),gold,2);
    path('M-16 9 Q-2 17 12 8 M-12 -16 Q-1 -3 10 -16',null,gold,3);
    oval(-3,-8,3,4,foam);
    for(let i=0;i<7;i++){
      const a=i/6;
      oval(-15+26*a,10+4*sin(Math.PI*a),1.55,1.55,'#fff6dd');
    }
    oval(-4,-41,25,24,skin);
    path('M-30 -30 C-41 -66 0 -82 19 -52 Q6 -48 -1 -58 Q-8 -42 -26 -39 L-24 -20Z',silk);
    path('M-28 -48 Q-22 -66 1 -61 M-55 -12 Q-35 -19 -37 -39',null,'#ffb4e2',1.8);
    const blinking=cos(t*1.72)<-.996;
    for(const a of [-9,11]){
      c.save();c.translate(a,-40);
      if(blinking)path('M-4 0 Q0 4 4 0',null,ink,1.6);
      else {
        oval(0,0,4.6,5.9,ink);oval(0,2,3.8,3.2,'#67447a');
        oval(1,-2,1.9,1.9,'white');oval(-1,3,.8,.8,'#ffcee6');
        path('M1 -5 Q6 -4 6 -7',null,ink,1.4);
      }
      path('M-4 -9 Q0 -12 4 -9',null,'#934b6f',1.3);
      c.restore();
      oval(a,-32,4,2.2,'#ee8791');
    }
    path('M-3 -32 Q2 -25 7 -32',null,ink,1.8);
    path('M-25 -56 L-34 -73 L-20 -68 L-15 -82 L-5 -70 L6 -77 L1 -62Z',gold,'#fff2bb',1.8);
    oval(-14,-69,4,5,'#4de9e4');star(-25,-43,7);oval(-25,-33,3,4,'#fffad3');
    // A small orbit of stardust around the mermaid's raised hand.
    for(let i=0;i<8;i++){
      const p=(i/8+t*.34)%1;
      const dx=45+sin(p*9)*p*32,dy=-38-48*p;
      oval(dx,dy,2*(1-p),2*(1-p),'#fffbc9');
    }
    const r=cheering?17:10+sin(2*t);
    halo(45,-38,r*3.2,'#ffe184dc');star(45,-38,r);c.restore();
  }
  return {halo,star,mermaid};
}

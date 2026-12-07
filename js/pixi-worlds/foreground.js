const TAU=Math.PI*2;
const materials={
  meadow:['#345647','#6f9253','#c1ad77'],
  forest:['#263b3b','#526849','#abb26a'],
  prehistoric:['#244a45','#467e59','#acaf67'],
  desert:['#674639','#b07552','#d8a974'],
  clouds:['#988db1','#c4b8db','#fff1d9'],
  moon:['#46507c','#678cc0','#bfdcf4'],
  ice:['#516d84','#9abcc9','#d9eef6'],
  peluches:['#8b7296','#bf89a4','#f0c2ae']
};

function frond(c, x, y, tilt, colors, scale) {
  c.save();c.translate(x,y);c.rotate(tilt);c.scale(scale,scale);
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-18,-35,-16,-88,15,-133);
  c.strokeStyle=colors[1];c.lineWidth=2.3;c.stroke();
  for(let i=0;i<13;i++){
    const a=i/13, root=-11*Math.sin(a*Math.PI)+15*a*a, yy=-122*a;
    const spread=(10+25*Math.sin(a*Math.PI))*(1-a*.57);
    for(const dir of [-1,1]){
      const x=dir*spread,dy=-(14+a*7);
      const gradient=c.createLinearGradient(root,yy,root+x,yy+dy);
      gradient.addColorStop(0,colors[0]);gradient.addColorStop(.64,colors[1]);gradient.addColorStop(1,colors[2]);
      c.fillStyle=gradient;
      c.beginPath();c.moveTo(root,yy);c.quadraticCurveTo(root+x*.26,yy+dy*.9,root+x,yy+dy);
      c.quadraticCurveTo(root+x*.74,yy-1,root,yy+4);c.fill();
    }
  }
  c.restore();
}

export function paintTreeFerns(c){
  const colors=materials.prehistoric;
  c.translate(168,237);
  for(const [x,y,a,s] of [[-43,1,-.82,1.32],[-20,0,-.52,1.59],[5,0,.03,1.42],
    [16,-7,.45,1.55],[48,0,.76,1.25],[-25,3,-1.08,.88],[23,3,.99,1.07]])frond(c,x,y,a,colors,s);
  for(let i=0;i<12;i++){
    const x=Math.sin(i*2.39996)*65,y=Math.cos(i)*8-11;
    c.beginPath();c.ellipse(x,y,7+(i%4)*2,4,-.14,0,TAU);c.fillStyle=colors[i%3];c.fill();
  }
}

export function paintForeground(c,habitat){
  c.translate(156,187);
  const colors=materials[habitat], crystal=habitat==='ice'||habitat==='moon';
  if(habitat==='forest'){
    for(let i=0;i<6;i++)frond(c,(i-2.5)*12,2,(i-2.5)*.24,colors,.79+i%2*.22);
    return;
  }
  if(habitat==='desert'){
    for(let i=0;i<8;i++){
      const a=i*2.39996,x=Math.sin(a)*86,y=-30-i%4*22;
      c.save();c.translate(x,y);c.rotate(Math.sin(a)*.59);
      const sun=c.createLinearGradient(-18,0,22,-16);
      sun.addColorStop(0,'#415c48');sun.addColorStop(.58,'#78885a');sun.addColorStop(1,'#c7ae70');
      c.beginPath();c.ellipse(0,0,19+i%3*3,40+i%2*10,0,0,TAU);c.fillStyle=sun;c.fill();
      for(let j=0;j<21;j++){
        const d=j*2.39996,r=Math.sqrt(j/21);
        const dx=Math.cos(d)*r*15,dy=Math.sin(d)*r*33;
        c.beginPath();c.moveTo(dx,dy);c.lineTo(dx+.7,dy-3.5);
        c.strokeStyle=j%3?'#cfbd89aa':'#f3d9a8';c.lineWidth=.85;c.stroke();
      }
      if(i%4===0){
        c.beginPath();c.ellipse(0,-39,8,6,-.3,0,TAU);c.fillStyle='#ed9b84';c.fill();
        c.beginPath();c.ellipse(-3,-42,4,3.8,.6,0,TAU);c.fillStyle='#f9c99b';c.fill();
      }
      c.restore();
    }
    return;
  }
  if(crystal){
    for(let i=0;i<9;i++){
      const a=i*2.39996,x=Math.sin(a)*106, y=4-i%3*10, h=54+i%4*24, w=11+i%3*7;
      const tilt=(Math.sin(a*.51)*.46);
      c.save();c.translate(x,y);c.rotate(tilt);
      const glass=c.createLinearGradient(-w,0,w,-h);
      glass.addColorStop(0,colors[0]);glass.addColorStop(.62,colors[1]);glass.addColorStop(1,colors[2]);
      c.beginPath();c.moveTo(-w,0);c.lineTo(-w,-h*.73);c.lineTo(1,-h);c.lineTo(w,-h*.77);c.lineTo(w,0);
      c.closePath();c.fillStyle=glass;c.fill();
      c.beginPath();c.moveTo(1,-h);c.lineTo(1,-3);c.lineTo(w,-3);c.lineTo(w,-h*.77);
      c.fillStyle='#d5efff6a';c.fill();
      c.beginPath();c.moveTo(-w+2,-h*.72);c.lineTo(1,-h+3);c.lineTo(w-2,-h*.77);
      c.strokeStyle='#e7fcf6ba';c.lineWidth=1.35;c.stroke();
      c.restore();
    }
    return;
  }
  if(habitat==='clouds'||habitat==='peluches'){
    for(let i=0;i<8;i++){
      const x=(i-3.5)*30,y=-(i%3)*15,rx=36+(i%3)*5,ry=27+(i%2)*13;
      const glaze=c.createLinearGradient(x,y-ry,x,y+ry);
      glaze.addColorStop(0,colors[2]);glaze.addColorStop(.48,colors[1]);glaze.addColorStop(1,colors[0]);
      c.beginPath();
      if(habitat==='peluches'){
        c.moveTo(x-rx,y);
        c.bezierCurveTo(x-rx,y-ry*.68,x-rx*.82,y-ry,x-rx*.34,y-ry);
        c.lineTo(x+rx*.48,y-ry*.88);
        c.bezierCurveTo(x+rx*.88,y-ry*.92,x+rx,y-ry*.46,x+rx,y);
        c.lineTo(x+rx*.75,y+ry*.55);c.lineTo(x-rx*.82,y+ry*.55);c.closePath();
      }else c.ellipse(x,y,rx,ry,-.13,0,TAU);
      c.fillStyle=glaze;c.fill();
      if(habitat==='peluches'){
        c.beginPath();c.ellipse(x,y,rx-4,ry-4,-.13,Math.PI,TAU);
        c.strokeStyle='#f9ebdb9e';c.lineWidth=1.3;c.setLineDash([2,3]);c.stroke();c.setLineDash([]);
        c.beginPath();c.ellipse(x+rx*.37,y-ry*.34,3.1,2.4,-.23,0,TAU);c.fillStyle='#a27294';c.fill();
      }
    }
    return;
  }
  for(let i=0;i<23;i++){
    const a=i*2.39996, x=Math.cos(a)*119, y=-(.55+.45*Math.sin(a*.51))*147;
    const glaze=c.createLinearGradient(0,0,x,y);
    glaze.addColorStop(0,colors[0]);glaze.addColorStop(.63,colors[1]);glaze.addColorStop(1,colors[2]);
    c.beginPath();c.moveTo(i*2-21,0);
    c.quadraticCurveTo(x*.19,y*.63,x,y);
    c.quadraticCurveTo(x*.68,y*.56,x*.45,-3);
    c.fillStyle=glaze;c.fill();
    if(i%4===0){
      c.beginPath();c.ellipse(x*.84,y*.86,5,4,-.3,0,TAU);
      c.fillStyle='#f9e3ae';c.fill();
    }
  }
}

export function paintGlider(c){
  // Membranous wings and a small pointed head read at a distant scale.
  c.beginPath();c.moveTo(3,30);c.bezierCurveTo(22,9,47,3,69,4);
  c.quadraticCurveTo(53,16,52,30);c.quadraticCurveTo(36,24,29,39);
  c.quadraticCurveTo(16,30,3,30);
  const light=c.createLinearGradient(0,42,61,1);
  light.addColorStop(0,'#2d3340');light.addColorStop(.52,'#685264');light.addColorStop(1,'#b58177');
  c.fillStyle=light;c.fill();
  c.beginPath();c.moveTo(9,29);c.quadraticCurveTo(42,8,66,6);
  c.strokeStyle='#d2a191';c.lineWidth=1.2;c.stroke();
}

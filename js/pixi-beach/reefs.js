function paintLantern(c){
  // A small Breton daymark, tapered masonry with a copper gallery.
  const path=(points,color)=>{
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath();c.fillStyle=color;c.fill();
  };
  c.save();
  path([[29,40],[55,40],[64,150],[19,150]],'#e4cfaf');c.clip();
  const wall=c.createLinearGradient(22,0,62,0);
  wall.addColorStop(0,'#939799');wall.addColorStop(.44,'#e1cfb5');wall.addColorStop(.68,'#f8e6c6');wall.addColorStop(1,'#ada6a0');
  c.fillStyle=wall;c.fillRect(15,35,55,120);
  for(const y of [59,99]){c.fillStyle='#aa534af2';c.fillRect(18,y,52,15);}
  for(let i=0;i<97;i++){
    const x=18+((i*37)%49),y=44+(i*19)%104;
    c.fillStyle=i%2?'#5d67712f':'#fff6d841';c.fillRect(x,y,2+i%4,1);
  }
  for(const y of [51,84,124]){c.fillStyle='#424e5b';c.fillRect(41,y,4,8);}
  c.restore();
  path([[25,40],[59,40],[55,45],[28,45]],'#59606b');
  c.fillStyle='#34444f';c.fillRect(31,21,22,18);
  c.fillStyle='#ffd492';c.fillRect(34,24,7,10);c.fillRect(44,24,6,10);
  path([[26,20],[42,8],[58,20],[56,23],[28,23]],'#90564c');
  c.fillStyle='#494e5c';c.fillRect(41,4,2,7);
}

export function reefs(stage,rock){
  const lantern=stage.brush(84,150,paintLantern);
  const gleam=stage.brush(64,48,c=>{
    c.scale(1,.75);
    const g=c.createRadialGradient(32,32,0,32,32,31);
    g.addColorStop(0,'#fffada');g.addColorStop(.14,'#ffecabdf');g.addColorStop(.4,'#ffda854f');g.addColorStop(1,'#ffe29400');
    c.fillStyle=g;c.fillRect(0,0,64,64);
  });
  const foam=stage.brush(320,48,c=>{
    for(let i=0;i<22;i++){
      const x=8+(i*83%285),y=13+(i*23%22),length=6+(i*17%44);
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+length*.4,y+2.6,x+length,y-1);
      c.strokeStyle=i%3?'#e7f3e5b3':'#fcfae3';c.lineWidth=1+i%3*.55;c.stroke();
    }
  });
  const tower=stage.sprite(lantern,.5,1),base=stage.sprite(rock,.5,.94),lamp=stage.sprite(gleam,.5,.5);
  const mid=Array.from({length:6},()=>({
    reflection:stage.sprite(rock,.5,.95),rock:stage.sprite(rock,.5,.95),foam:stage.sprite(foam,.5,.40)
  }));
  function draw({w,h,scroll,unit,top,time,night,focus}){
    const H=h*unit,horizon=Math.max(.16,Math.min(.32,(485-top)/H-.27));
    const tint=(255-Math.round(169*night))*65536+(255-Math.round(150*night))*256+255-Math.round(118*night);
    const center=scroll+w*unit*.5;
    const bx=w*(.82)-center*.045/unit,by=h*(horizon+.026);
    const islandW=h*.18,towerH=h*.083;
    tower.position.set(bx,by-islandW*.071);tower.height=towerH;tower.width=towerH*.56;tower.tint=tint;
    base.position.set(bx,by);base.width=islandW;base.height=islandW*.16;base.tint=tint;
    lamp.position.set(bx,by-islandW*.071-towerH*.80);lamp.width=h*.043;lamp.height=h*.03;
    lamp.alpha=night*(.23+.72*(.5+.5*Math.cos(time*.99))**7);
    const pitch=655,first=Math.floor((center*.45-w*unit*.5)/pitch)-1;
    for(const [i,item] of mid.entries()){
      const cell=first+i,seed=Math.sin(cell*13.39),wx=(cell+.27+.16*seed)*pitch;
      const x=w*.5+(wx-center*.45)/unit,y=h*(horizon+.102+.035*seed);
      const width=(130+52*seed)/unit,height=width*rock.height/rock.width;
      const dir=cell%2?1:-1;
      item.rock.position.set(x,y);item.rock.scale.set(dir*width/rock.width,height/rock.height);
      item.rock.tint=tint;item.rock.alpha=1-.52*focus;
      item.reflection.position.set(x,y);item.reflection.scale.set(dir*width/rock.width,-height*(.18+.035*Math.sin(time*.93+cell))/rock.height);
      item.reflection.tint=0x78949e;item.reflection.alpha=.21*(1-.65*focus);
      const swell=.5+.5*Math.sin(time*1.1+cell*2.7);
      item.foam.position.set(x+4*Math.sin(time*.8+cell),y+height*.015);
      item.foam.width=width*(.79+.41*swell);item.foam.height=height*(.12+.05*swell);item.foam.alpha=(.26+.54*swell)*(1-focus*.65);
    }
  }
  return draw;
}

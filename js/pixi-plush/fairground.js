import {Container,Sprite} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import {roomLayout,screenX,screenY} from './layout.js';

const turn=2*Math.PI;
const period=roomLayout.panelWidth*2;
const cabins=8,radius=101;

function wheelPaint(stage){
  function paint(size,draw){
    return stage.brush(size*2,size*2,c=>{
      c.scale(2,2);
      c.translate(size/2,size/2);
      c.lineCap=c.lineJoin='round';
      draw(c);
    });
  }
  function circle(c,x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,turn);c.fill();
  }
  function stroke(c,ink,width){
    c.strokeStyle=ink;c.lineWidth=width;c.stroke();
  }
  function beam(c,x,y,xx,yy,width,color){
    c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);
    stroke(c,'#663528',width+2);stroke(c,color,width);
    stroke(c,'#ffecac70',width*.32);
  }
  const stand=paint(304,c=>{
    for(const dir of [-1,1]){
      beam(c,0,0,dir*68,132,14,'#20878b');
      beam(c,0,49,dir*54,123,5,'#c87c35');
    }
    beam(c,-90,134,90,134,15,'#974135');
    beam(c,-85,128,85,128,4,'#e9b65a');
    for(let i=-5;i<=5;i++)circle(c,i*15,136,2,'#ffdd80');
  });
  const wheel=paint(232,c=>{
    for(let i=0;i<cabins;i++){
      c.rotate(turn/cabins);
      beam(c,0,0,radius,0,6,'#cf8045');
      beam(c,radius,0,71,71,4,'#d58f42');
      beam(c,71,0,50,50,3,'#488788');
    }
    for(const [r,ink,l] of [[101,'#793929',11],[101,'#b83834',8],[104,'#ffd286',2],[97,'#f8b852',2],[71,'#a74b2c',5],[71,'#ffcd68',3]]){
      c.beginPath();c.arc(0,0,r,0,turn);stroke(c,ink,l);
    }
    for(let i=0;i<48;i++){
      c.rotate(turn/48);circle(c,101,0,1.9,'#ffefad');
    }
    circle(c,0,0,21,'#773c2a');circle(c,0,0,19,'#ebac49');circle(c,0,0,16,'#237984');
    c.beginPath();
    for(let i=0;i<10;i++){
      const angle=i*turn/10,r=i%2?7:15;
      c.lineTo(Math.sin(angle)*r,-Math.cos(angle)*r);
    }
    c.fillStyle='#ffe49b';c.fill();circle(c,0,0,4,'#b86832');
  });
  const cups=['#be4343','#1c8992','#b16c93','#588f62'].map(color=>paint(52,c=>{
    c.beginPath();c.moveTo(-22,5);c.lineTo(22,5);c.quadraticCurveTo(19,23,0,23);
    c.quadraticCurveTo(-19,23,-22,5);
    const enamel=c.createLinearGradient(-21,0,22,0);
    enamel.addColorStop(0,'#78332b');enamel.addColorStop(.38,color);enamel.addColorStop(.68,color);enamel.addColorStop(1,'#633326');
    c.fillStyle=enamel;c.fill();stroke(c,'#733929',1.8);
    beam(c,-21,5,21,5,3,'#ffd177');
    for(const x of [-10,0,10])circle(c,x,13,x?1.6:3.4,'#ffe395');
  }));
  return {stand,wheel,cups};
}

// The passengers are suspended from individual pins. Their orientation is
// independent of the wheel, with a damped response to changing speed.
export function fairground(stage,art,glow,shadow){
  const paint=wheelPaint(stage);
  const riders=['fox','panda','doll','rose','elephant','giraffe','cocoa','robot'];
  const rides=[773,2935].map((home,index)=>{
    const root=new Container();stage.add(root);
    function add(texture){
      const sprite=new Sprite(texture);sprite.anchor.set(.5);root.addChild(sprite);return sprite;
    }
    const shade=add(shadow);shade.position.set(0,140);shade.width=256;shade.height=23;
    const frame=add(paint.stand),wheel=add(paint.wheel);
    frame.scale.set(.5);wheel.scale.set(.5);
    const seats=riders.map((name,i)=>{
      const lamp=add(glow),friend=add(art[name]),cup=add(paint.cups[i%4]);
      cup.scale.set(.5);friend.anchor.set(.5,.85);
      friend.height=42;friend.width=42*friend.texture.width/friend.texture.height;
      return {friend,cup,lamp};
    });
    return {root,frame,wheel,seats,home,angle:index*.37,speed:0};
  });
  return (scene,play)=>{
    const {w,unit,scroll,dt,reduced,tint,night,time,focus}=scene;
    for(const ride of rides){
      const {root,frame,wheel,seats,home}=ride;
      const x=home+period*Math.round((scroll+w*unit*.5-home)/period),y=169;
      const boost=play('wheel',x,y,248,255);
      const old=ride.speed;
      ride.speed+=((.32+boost*.97)-old)*(1-Math.exp(-dt*3));
      ride.angle+=ride.speed*dt;
      root.visible=x+150>scroll&&x-150<scroll+w*unit&&focus<.99;
      if(!root.visible)continue;
      root.position.set(screenX(x,scene),screenY(y,scene));root.scale.set(1/unit);
      root.alpha=1-focus;wheel.rotation=ride.angle;
      wheel.tint=frame.tint=tint;
      seats.forEach(({friend,cup,lamp},i)=>{
        const angle=ride.angle+i*turn/cabins;
        const x=radius*Math.cos(angle),y=radius*Math.sin(angle);
        const swing=reduced?0:.045*Math.sin(angle*2+time*1.6)+.19*boost*Math.sin(3*angle+time*3);
        cup.position.set(x,y);cup.rotation=swing;cup.tint=tint;
        friend.position.set(x-7*Math.sin(swing),y+7*Math.cos(swing));friend.rotation=swing;friend.tint=tint;
        lamp.position.set(x,y+13);lamp.width=lamp.height=38;
        lamp.alpha=(.16+.50*night+boost*.32)*(.74+.26*Math.cos(i*1.57-time*4));
      });
    }
  };
}

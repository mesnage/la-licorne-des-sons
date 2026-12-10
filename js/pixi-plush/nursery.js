import {roomDepth as D,floorY,projectedX} from './layout.js';
import {Container,Sprite} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';

export function furnishings(stage,textures,near){
 const shelves=[[0,185,267],[2,-520,112],[0,910,237],[5,1220,71],[4,1620,121]];
 const toys=[[3,40,141],[5,795,100],[4,1650,145]];
 const stops=near?toys:shelves,speed=near?D.front:D.wall,period=near?2210:2400;
 const group=new Container();stage.add(group);
 const shadow=stage.brush(72,20,c=>{
   c.scale(1,.28);const g=c.createRadialGradient(36,36,0,36,36,35);g.addColorStop(0,'#614158a3');g.addColorStop(1,'#61415800');
   c.fillStyle=g;c.fillRect(0,0,72,72);
 });
 const items=[];
 return ({scroll,unit,w,h,shore,time,focus,tint})=>{
   const offset=(scroll+w*unit*.5)*speed-w*unit*.5;let n=0;
   for(let repeat=Math.floor((offset-350)/period);repeat<=Math.floor((offset+w*unit+350)/period);repeat++){
     for(const [kind,x,height] of stops){
       const sx=projectedX(repeat*period+x,speed,scroll,unit,w),size=height/unit;
       if(sx< -size||sx>w+size)continue;
       if(!items[n]){
         const s=new Sprite(textures[kind]),shade=new Sprite(shadow);
         s.anchor.set(.5,1);shade.anchor.set(.5,.5);group.addChild(shade,s);items.push({s,shade});
       }
       const {s,shade}=items[n++];s.visible=shade.visible=true;s.texture=textures[kind];
       s.height=size;s.width=size*s.texture.width/s.texture.height;
       s.position.set(sx,floorY(shore,h,near?D.frontLine:D.wallLine));
       s.rotation=kind===4?.071*Math.sin(time*1.63+x):0;s.tint=tint;s.alpha=1-focus*(near?1:.42);
       shade.position.set(sx+size*.035,s.y-1/unit);shade.width=s.width*.99;shade.height=size*.09;shade.alpha=.56*s.alpha;
     }
   }
   for(;n<items.length;n++)items[n].s.visible=items[n].shade.visible=false;
 };
}

export function feltMobile(stage){
 const charms=['star','moon','heart'].map((shape,index)=>stage.brush(88,182,c=>{
   c.lineWidth=1.6;c.strokeStyle='#ac8266';c.beginPath();c.moveTo(44,0);c.lineTo(44,109);c.stroke();
   c.translate(44,136);c.beginPath();
   if(shape==='star'){for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?14:31;c[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}c.closePath();}
   else if(shape==='moon'){c.moveTo(10,-29);c.bezierCurveTo(-40,-31,-40,35,12,28);c.quadraticCurveTo(-13,6,10,-29);}
   else{c.moveTo(0,26);c.bezierCurveTo(-55,-5,-19,-43,0,-18);c.bezierCurveTo(25,-46,50,-2,0,26);}
   c.fillStyle=['#edbd70','#b4caca','#d98e9d'][index];c.fill();c.strokeStyle='#a47769';c.lineWidth=1.3;c.stroke();
   c.scale(.83,.83);c.setLineDash([2.4,3.8]);c.strokeStyle='#fff0c8';c.stroke();
 }));
 const nodes=Array.from({length:7},(_,i)=>stage.sprite(charms[i%3],.5,0));
 return ({scroll,unit,w,h,time,night,flash,focus,tint})=>{
   nodes.forEach((s,i)=>{
     const gap=Math.min(192/unit,w*.40),period=nodes.length*gap;
     const x=((gap*(i+.33)-scroll*.29/unit)%period+period)%period-gap*.57;
     s.position.set(x,-16/unit);s.height=Math.min(h*.26,(135+(i%3)*17)/unit);s.width=s.height*88/182;
     s.rotation=Math.sin(time*(.74+.04*(i%3))+i)*(.055+.09*flash);
     s.alpha=(.92-.80*focus);s.tint=night>.5&&i%3===0?0xffdda1:tint;
   });
 };
}

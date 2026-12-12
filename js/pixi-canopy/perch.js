import {route} from './bough.js';

// The toe pads wrap around these two points in the painting. All distances are world units.
export const grips=[[76,56],[164,32]];
export const root=[29,137],perchWidth=207,perchHeight=148;
export function roostSite(halt){
 const x=320+halt*640+130,dir=halt%2===0?1:-1;
 return {x,y:route.y(x)+6,dir,scale:.82+.09*Math.sin(halt*2.71)};
}
export function gripAt(site,index){
 const [x,y]=grips[index];
 return {x:site.x+(x-root[0])*site.scale*site.dir,y:site.y+(y-root[1])*site.scale};
}

export function paintPerch(stage,bark){
 return stage.brush(perchWidth*2,perchHeight*2,c=>{
   c.scale(2,2);
   const main=new window.Path2D('M5 148Q19 125 55 107Q84 89 108 64Q127 40 150 33Q168 27 196 31Q199 34 192 35Q164 32 148 42Q129 50 119 70Q93 111 68 126L54 148Z');
   const fork=new window.Path2D('M59 111Q69 89 64 72Q60 60 48 59L41 58Q41 55 47 54Q61 55 72 54Q85 51 98 57Q100 60 94 60L77 59Q69 59 70 66Q85 90 76 101Z');
   function wood(shape){
     c.fillStyle='#77543a';c.fill(shape);
     c.save();c.clip(shape);c.globalAlpha=.78;
     const grain=bark.source.resource;
     c.drawImage(grain,grain.width*.21,grain.height*.29,grain.width*.39,grain.height*.22,0,20,207,129);
     c.restore();
   }
   function line(d,ink,width){
     c.strokeStyle=ink;c.lineWidth=width;c.lineCap='round';c.stroke(new window.Path2D(d));
   }
   wood(fork);wood(main);
   line('M19 140Q67 109 88 86T139 40Q164 26 193 32','#8c9351',3);
   line('M43 56Q58 58 72 55Q85 53 96 58','#a4a662',2);
   line('M26 144Q84 114 108 75Q121 51 142 44','#423b2c',1.8);
   line('M43 136Q78 115 96 90','#b09b62',1.3);
   // Humid bark carries lichens and a small epiphyte below the birds' toes.
   for(let i=0;i<34;i++){
     const u=i/33,x=24+102*u,y=136-89*u+3*Math.sin(u*6);
     c.fillStyle=i%3?'#79884c':'#bcc485';c.beginPath();
     c.ellipse(x,y+(i*7%11),1+i%3,.8+i%2,-.44,0,Math.PI*2);c.fill();
   }
   for(let i=0;i<8;i++){
     const x=85+Math.cos(i*1.83)*19,y=92-8-i*2.1;
     const leaf=new window.Path2D();leaf.moveTo(85,94);leaf.quadraticCurveTo(x-3,y,x,y-4);
     leaf.quadraticCurveTo(x+4,y+2,85,94);c.fillStyle=['#556b3d','#798c40','#a1b360'][i%3];c.fill(leaf);
   }
 });
}

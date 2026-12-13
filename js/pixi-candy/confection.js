import {foot,route} from './wafer.js';
const icing='#fff8e0';
function oval(c,x,y,w,h,fill){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
}
function glaze(c,r,colours){
 const g=c.createLinearGradient(-r,0,r,0);
 colours.forEach((v,i)=>g.addColorStop(i/(colours.length-1),v));return g;
}
function bead(c,x,y,r,color){
 oval(c,x,y+1,r,r,'#713828');oval(c,x,y,r,r,color);
 oval(c,x-r*.28,y-r*.4,r*.34,r*.23,'#fffada');
}

export function cookie(texture,distance,color,joy,wx,size){
 const c=texture.source.resource.getContext('2d');
 c.clearRect(0,0,260,280);c.save();c.translate(0,9);
 const a=distance*Math.PI/27;
 c.scale(2,2);c.translate(65,0);c.lineCap='round';
 const step=Math.sin(a),lift=Math.abs(step)*3;
 const dough=glaze(c,32,['#ae4c20','#ed9943','#d9772d','#a74420']);
 function limb(x,y,u,v){
   for(const [w,col] of [[22,'#84361c'],[18,dough]]){
     c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke();
   }
   c.save();c.translate(x*.26+u*.74,y*.26+v*.74);
   c.rotate(Math.atan2(v-y,u-x));c.strokeStyle=icing;c.lineWidth=3;
   c.beginPath();c.moveTo(0,-8);c.lineTo(3,-3);c.lineTo(-1,2);c.lineTo(1,8);c.stroke();c.restore();
 }
 for(const d of [-1,1]){
   const toe=foot(distance,d),scale=size/134;
   const ground=(route.y(wx+toe.x*scale)-route.y(wx))/scale;
   limb(d*11,91-lift,toe.x,119+ground-toe.lift);
   limb(d*16,65-lift,d*(44-5*step*d),72-37*joy+16*d*step*(1-joy));
 }
 c.translate(0,-lift);
 oval(c,0,79,23,29,'#923c1e');oval(c,0,78,21,28,dough);
 c.save();c.translate(0,34);c.rotate(.09*step);
 oval(c,0,0,33,32,'#823419');oval(c,0,-1,31,30,dough);
 c.beginPath();c.arc(0,0,27,3.55,5.9);c.strokeStyle=icing;c.lineWidth=3;c.stroke();
 for(const d of [-1,1]){
   bead(c,10*d,-2,4,'#372023');oval(c,19*d,6,6,4,'#ff8773');
 }
 c.beginPath();c.arc(0,4,11,.27,2.88);c.lineWidth=3.5;c.stroke();
 c.restore();
 for(const d of [-1,1])oval(c,9*d,64,9,7,color);
 bead(c,0,64,5,color);bead(c,0,80,5,'#fc4956');bead(c,0,94,5,'#52dccc');
 c.restore();texture.source.update();
}
// Painting coordinates of the three chocolate lips and their spillways.
// Only the liquid receives moving reflections. The brass bowl remains rigid.
export function pour(texture,source,t,boost){
 const c=texture.source.resource.getContext('2d');
 c.clearRect(0,0,512,576);
 c.drawImage(source,0,0,512,516,0,55,512,516);
 c.save();c.translate(0,55);
 c.globalCompositeOperation='source-atop';
 for(const [top,bottom,streams] of [[103,164,[203,248,316]],[199,261,[166,250,355]],[294,350,[121,248,393]]]){
   for(const [i,x] of streams.entries()){
     const u=(t*1.52+i*.31+top*.127)%1;
     const y=top+(bottom-top)*u*u;
     const g=c.createLinearGradient(x,y-20,x,y+12);
     g.addColorStop(0,'#ffd7af00');g.addColorStop(.63,'#ffb47caa');g.addColorStop(1,'#ffb47c00');
     c.fillStyle=g;c.globalAlpha=Math.sin(Math.PI*u);
     c.fillRect(x-4,y-20,i===1?8:5,32);
     c.globalAlpha=.6*(1-u);c.lineWidth=2;c.strokeStyle='#ffcb95';
     c.beginPath();c.ellipse(x,bottom,5+u*19,2+u*3,0,0,Math.PI*2);c.stroke();
   }
 }
 c.globalCompositeOperation='source-over';c.globalAlpha=1;
 for(let i=0;i<22;i++){
   const u=(t*1.22+i*.618)%1,dir=i%2?1:-1;
   const x=256+dir*(126+u*(52+39*boost)),y=339-4*u*(1-u)*(16+i%5*7+boost*115);
   c.fillStyle='#75301d';c.beginPath();c.ellipse(x,y,4,6,0,0,Math.PI*2);c.fill();
   oval(c,x-1,y-2,1.4,1.7,'#ffc399');
 }
 c.restore();texture.source.update();
}

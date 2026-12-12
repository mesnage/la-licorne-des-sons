const tau=2*Math.PI;
const icing='#fff8e0';
function oval(c,x,y,w,h,fill){
 c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=fill;c.fill();
}
function glaze(c,r,colours){
 const g=c.createLinearGradient(-r,0,r,0);
 colours.forEach((v,i)=>g.addColorStop(i/(colours.length-1),v));return g;
}
function bead(c,x,y,r,color){
 oval(c,x,y+1,r,r,'#713828');oval(c,x,y,r,r,color);
 oval(c,x-r*.28,y-r*.4,r*.34,r*.23,'#fffada');
}

export function cookie(c,a,color,jump=false){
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
   limb(d*11,91-lift,d*17+10*step,119-12*Math.max(0,d*Math.cos(a)));
   limb(d*16,65-lift,d*(44-5*step*d),jump?36:72+18*d*step);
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
}
export function swirl(c,colour){
 c.translate(128,128);
 oval(c,0,2,123,123,'#924547');oval(c,0,0,120,120,icing);
 for(let i=0;i<8;i++){
   c.rotate(tau/8);c.fillStyle=i%2?colour:'#ff8296';
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(32,-55,100,-49,120,0);
   c.arc(0,0,120,0,.39);c.bezierCurveTo(93,-24,35,-38,0,0);c.fill();
 }
 const g=c.createRadialGradient(-24,-32,36,0,0,120);
 g.addColorStop(0,'#ffffff00');g.addColorStop(.8,'#ce496331');g.addColorStop(.94,'#ffffff77');g.addColorStop(1,'#90234469');
 oval(c,0,0,120,120,g);oval(c,-45,-65,28,12,'#ffffffad');
}
export function fountain(c,t,power){
 c.clearRect(0,0,540,640);c.save();c.scale(2,2);c.translate(135,0);
 const brass=glaze(c,110,['#8d431d','#ffcb59','#fff6bd','#dc8426','#fff0a0','#883811']);
 const cocoa=glaze(c,92,['#401621','#a64729','#68251b','#431423','#883121','#35111a']);
 oval(c,0,296,88,15,brass);oval(c,0,272,43,29,brass);
 oval(c,0,245,118,45,brass);oval(c,0,241,115,26,cocoa);
 for(let j=0;j<3;j++){
   const r=93-25*j,y=241-j*68;
   oval(c,0,y,r+8,15,brass);oval(c,0,y,r+4,11,cocoa);
   c.beginPath();c.moveTo(-r,y);c.lineTo(-r+10,y-56);
   c.quadraticCurveTo(0,y-105,r-10,y-56);c.lineTo(r,y);c.quadraticCurveTo(0,y+19,-r,y);c.fillStyle=cocoa;c.fill();
   for(let i=-8;i<=8;i++){
     const u=i/9,f=(t*(1.14+power)+Math.sin(i*17+j)+3)%1;
     const x=u*(r-11+10*f),v=y-57+u*u*7+61*f;
     const shine=c.createLinearGradient(0,v-18,0,v+9);
     shine.addColorStop(0,'#ffb17800');shine.addColorStop(.57,i%2?'#ffba808c':'#210b1599');shine.addColorStop(1,'#ffb17800');
     c.strokeStyle=shine;c.lineWidth=2+2*Math.sin(f*Math.PI);c.lineCap='round';
     c.beginPath();c.moveTo(x,v-18);c.lineTo(x+u*2,v+9);c.stroke();
     oval(c,u*r,y+7-8*u*u,4,1.8,'#f99e6e88');
   }
 }
 bead(c,0,25,17,'#e52e41');
 for(let i=0;i<26;i++){
   const u=(t*1.35+i*.618)%1;
   oval(c,(i%2?1:-1)*(84+43*u),244-4*u*(1-u)*(16+i%6*5+power*110),3,4,i%3?'#71301d':'#ffd070');
 }
 c.restore();
}

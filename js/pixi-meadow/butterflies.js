// A short flight followed by a longer pause on each blossom. Both the landing
// and the wings respond to the same wind that bends the meadow.
export function butterflies(stage,route,reduced){
 const palettes=[['#fab848','#cb623e'],['#a8c9f3','#5b78c0']];
 const textures=palettes.map(([gold,red])=>stage.brush(72,74,c=>{
   const wing=new window.Path2D('M8 62C6 45 14 9 57 4C72 4 66 25 43 40C64 37 61 54 46 62Q27 74 8 62Z');
   const wash=c.createLinearGradient(10,55,50,5);wash.addColorStop(0,red);wash.addColorStop(.71,gold);wash.addColorStop(1,'#423742');
   c.fillStyle=wash;c.fill(wing);c.strokeStyle='#514044';c.lineWidth=2.8;c.stroke(wing);
   c.lineWidth=1.1;c.stroke(new window.Path2D('M10 61Q25 37 55 11M11 60Q28 42 57 26M11 61Q29 48 46 43M11 62Q27 60 49 57'));
   c.fillStyle='#ffedcd';for(const [x,y] of [[54,9],[61,12],[61,18],[56,24],[53,48],[48,58]]){c.beginPath();c.arc(x,y,1.8,0,Math.PI*2);c.fill();}
 }));
 // The body and petals use the same local point on this stem, even as the wind bends it.
 const flower=stage.brush(50,90,c=>{
   c.lineWidth=2.3;c.strokeStyle='#687137';
   c.stroke(new window.Path2D('M25 90Q22 63 26 43T25 16'));
   c.fillStyle='#849148';c.fill(new window.Path2D('M25 70Q10 66 8 55Q22 58 25 70M25 49Q30 34 41 32Q39 44 25 49'));
   for(let i=0;i<8;i++){
     c.save();c.translate(25,15);c.rotate(i*Math.PI/4);
     c.fillStyle=i%2?'#fff5ce':'#f6dfbd';
     c.beginPath();c.ellipse(0,-6,3.8,7.3,0,0,Math.PI*2);c.fill();c.restore();
   }
   c.fillStyle='#d59138';c.beginPath();c.ellipse(25,15,4.7,3.8,0,0,Math.PI*2);c.fill();
 });
 const pitch=326;
 const patches=[];
 return function draw({time,scroll,unit,w,top,focus,night,flash}){
   const first=Math.floor(scroll/pitch)-1,count=Math.ceil(w*unit/pitch)+2;
   while(patches.length<count){
     patches.push({stems:[stage.sprite(flower,.5,1),stage.sprite(flower,.5,1)],
       wings:[stage.sprite(textures[0],.12,.84),stage.sprite(textures[0],.12,.84)]});
   }
   for(const [i,{stems,wings}] of patches.entries()){
     const cell=first+i,seed=Math.sin(cell*77.1)*.5+.5,cycle=time*(.17+seed*.04)+seed*9;
     const lap=Math.floor(cycle),phase=reduced?.9:cycle-lap,flight=Math.min(1,phase/.53);
     const ease=flight*flight*(3-2*flight),arch=Math.sin(Math.PI*flight);
     const blend=lap%2===0?ease:1-ease;
     let x=0,y=0;
     for(const [j,stem] of stems.entries()){
       const wx=(cell+.27)*pitch+j*(76+seed*20);
       const height=26+seed*8+j*4,scale=height/(90*unit);
       const angle=.065*Math.sin(wx*.008-time*1.35)+.022*Math.sin(time*.7+cell);
       stem.position.set((wx-scroll)/unit,(route.y(wx)-top+65+seed*12+j*4)/unit);
       stem.scale.set(scale);stem.rotation=angle;stem.alpha=1-focus;stem.visible=i<count;
       stem.tint=((255-Math.round(night*166))<<16)|((255-Math.round(night*143))<<8)|(255-Math.round(night*112));
       const weight=j?blend:1-blend;
       x+=weight*(stem.x+75*scale*Math.sin(angle));
       y+=weight*(stem.y-75*scale*Math.cos(angle));
     }
     x+=arch*Math.sin(time*3+cell)*6/unit;
     y-=arch*(45+seed*23+flash*6)/unit;
     const flutter=.5+.5*Math.sin(time*13.5+cell),open=.18+.78*flutter*arch+.16*(.5+.5*Math.sin(time*2.7+cell));
     for(const [side,s] of wings.entries()){
       const size=(.167+.038*seed)/unit;
       s.texture=textures[Math.abs(cell)%2];
       s.position.set(x,y);s.scale.set((side?1:-1)*size*open,size);
       s.rotation=.16*arch*Math.sin(cycle*6.28)+.19*(side?1:-1);
       s.alpha=(1-focus)*(1-night);s.visible=i<count&&s.alpha>.012;
     }
   }
 };
}

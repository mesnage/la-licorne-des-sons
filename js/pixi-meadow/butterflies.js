// A short flight followed by a longer pause on each blossom. Both the landing
// and the wings respond to the same wind that bends the meadow.
export function butterflies(stage){
 const palettes=[['#fab848','#cb623e'],['#a8c9f3','#5b78c0']];
 const textures=palettes.map(([gold,red])=>stage.brush(72,74,c=>{
   const wing=new window.Path2D('M8 62C6 45 14 9 57 4C72 4 66 25 43 40C64 37 61 54 46 62Q27 74 8 62Z');
   const wash=c.createLinearGradient(10,55,50,5);wash.addColorStop(0,red);wash.addColorStop(.71,gold);wash.addColorStop(1,'#423742');
   c.fillStyle=wash;c.fill(wing);c.strokeStyle='#514044';c.lineWidth=2.8;c.stroke(wing);
   c.lineWidth=1.1;c.stroke(new window.Path2D('M10 61Q25 37 55 11M11 60Q28 42 57 26M11 61Q29 48 46 43M11 62Q27 60 49 57'));
   c.fillStyle='#ffedcd';for(const [x,y] of [[54,9],[61,12],[61,18],[56,24],[53,48],[48,58]]){c.beginPath();c.arc(x,y,1.8,0,Math.PI*2);c.fill();}
 }));
 const pairs=Array.from({length:5},(_,i)=>[stage.sprite(textures[i%2],.12,.84),stage.sprite(textures[i%2],.12,.84)]);
 return function draw({time,scroll,unit,w,h,top,focus,night,flash}){
   const pitch=326,center=scroll+w*unit*.5,first=Math.floor((center-w*unit*.5)/pitch)-1;
   for(const [i,pair] of pairs.entries()){
     const cell=first+i,seed=Math.sin(cell*77.1)*.5+.5,cycle=time*(.18+seed*.04)+seed*9.;
     const half=Math.floor(cycle),phase=cycle-half,flight=Math.min(1,phase/.64);
     const ease=flight*flight*(3-2*flight),arch=Math.sin(Math.PI*flight);
     const between=half%2===0?ease:1-ease;
     const worldX=(cell+.31)*pitch+between*85+Math.sin(time*3.+cell)*arch*6;
     const soil=488+32*Math.sin((worldX-320)/245)+10*Math.sin(worldX/470+1.3);
     const x=(worldX-scroll)/unit,y=(soil-top+74+seed*28-arch*(62+seed*26))/unit;
     const flutter=time*(phase<.64?13.5:3.3)+cell,open=.26+.74*(.5+.5*Math.sin(flutter));
     for(const [side,s] of pair.entries()){
       const size=(.167+.038*seed)/unit;
       s.position.set(x,y-flash*13/unit);
       s.scale.set((side?1:-1)*size*open,size);
       s.rotation=.16*Math.sin(cycle*6.28)+.19*(side?1:-1);
       s.alpha=(1-focus)*(1-night);
       s.visible=x>-20&&x<w+20&&s.alpha>.012&&y<h+12;
     }
   }
 };
}

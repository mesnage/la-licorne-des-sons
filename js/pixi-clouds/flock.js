import {Rectangle,Texture} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';

const species=[
 {id:'swallow',back:'#335983',tip:'#264269',chest:'#fff1d3',bib:'#ce755f',size:55,fork:15},
 {id:'swift',back:'#836d87',tip:'#51485f',chest:'#e2ccd0',bib:'#f4dce1',size:51,fork:6},
 {id:'crane',back:'#c2c6cf',tip:'#4b536c',chest:'#fff4df',bib:'#b86e62',size:92,neck:16},
 {id:'albatross',back:'#abafbb',tip:'#474d62',chest:'#fff5da',bib:'#f7e6c6',size:87},
 {id:'eagle',back:'#977156',tip:'#57455a',chest:'#cfa779',bib:'#f1d5a5',size:78}
];
const cell=112,frames=16;
function pose(c,b,beat){
 const neck=b.neck??0,fork=b.fork??0;
 function shape(d,fill){c.fillStyle=fill;c.fill(new window.Path2D(d));}
 function wing(back){
   c.save();c.translate(back?0:-3,0);
   const lift=beat*(back?.73:1.);
   c.transform(back?.73:1.,0,back?.41:.20,lift,0,0);
   const plume=c.createLinearGradient(0,-35,0,3);
   plume.addColorStop(0,b.tip);plume.addColorStop(.7,back?b.tip:b.back);plume.addColorStop(1,lift<0?b.chest:b.back);
   shape('M8 1Q4 -11 -4 -18Q-15 -28 -33 -38Q-30 -30 -21 -22L-29 -27Q-22 -15 -10 -10Q-6 -4 -3 1Z',plume);
   shape('M1 -5Q-4 -16 -18 -25Q-8 -17 -4 -7Z',b.chest+'80');
   c.restore();
 }
 wing(true);
 shape('M-3 -2Q-13 0 -18 -1L-'+(28+fork)+' -6L-23 1L-'+(28+fork*.65)+' 6Q-15 3 -5 5Z',b.tip);
 if(neck)shape('M-11 0L-41 4L-44 3L-41 6L-11 4Z',b.tip);
 shape('M-17 1Q-7 -7 4 -5Q10 -4 '+(15+neck)+' -9L'+(18+neck)+' -5Q10 1 4 5Q-6 10 -17 1Z',b.chest);
 shape('M-17 1Q-6 -7 4 -5L'+(16+neck)+' -10L'+(17+neck)+' -7Q9 -5 3 -1Q-6 -3 -17 1Z',b.back);
 const head=15+neck;
 c.save();c.translate(head,-8);shape('M-5 1Q-5 -5 1 -5Q7 -5 7 0Q5 6 -2 5Z',b.bib);
 shape('M3 -3Q7 -2 7 1L'+(neck?19:12)+' 0L6 3Z',neck?'#bd9156':b.tip);
 c.fillStyle='#252945';c.beginPath();c.arc(3,-1.7,1.3,0,Math.PI*2);c.fill();c.restore();
 wing(false);
}
export function flyingBirds(stage,reduced){
 const sheets=species.map(b=>{
   const atlas=stage.brush(cell*frames,cell,c=>{
     for(let i=0;i<frames;i++){c.save();c.translate(i*cell+53,56);pose(c,b,Math.cos(i*Math.PI*2/frames));c.restore();}
   });
   return Array.from({length:frames},(_,i)=>new Texture({source:atlas.source,frame:new Rectangle(i*cell,0,cell,cell)}));
 });
 const birds=species.map((bird,i)=>({bird,s:stage.sprite(sheets[i][0],.47,.5),greet:0,rect:null}));
 function targets(){return birds.map(b=>b.rect).filter(Boolean);}
 function greet(b){b.greet=1;return b.bird.id;}
 return {reacting:()=>birds.some(b=>b.greet>0),draw({time,dt,w,h,scroll,unit,focus,night}){
   const depth=[.21,.36,.15,.27,.12];
   for(const [i,b] of birds.entries()){
     const {s,bird}=b,z=depth[i],pace=time*(i===0?1.18:.57)+i*2.15;
     b.greet=Math.max(0,b.greet-dt*.62);
     const turn=Math.sin(pace*.51+i);
     const extent=w+220/unit,world=i*.389+.05+time*(.016+i*.001)-scroll*z/(extent*unit);
     const x=i===0?w*(.65+.095*turn):((world-Math.floor(world))*extent-110/unit);
     const y=h*([.29,.21,.38,.16,.265][i]+.036*Math.sin(pace*.56+i))-(reduced?0:Math.sin(b.greet*Math.PI)*29/unit);
     const flight=(time*(bird.neck?1.04:1.75)+i*.17)%1;
     const gliding=Math.sin(pace*.63+i)>.46&&b.greet<.1;
     const frame=reduced?(b.greet>.1?5:2):gliding?2:Math.floor(flight*frames);
     s.texture=sheets[i][frame];s.position.set(x,y);
     const scale=Math.min(bird.size/unit,w*.16)/cell;
     s.scale.set(scale,scale);s.rotation=reduced?0:.055*Math.sin(pace*.62)-.08*b.greet;
     s.tint=(255-Math.round(74*night))*65536+(255-Math.round(60*night))*256+255-Math.round(28*night);
     s.alpha=(i===0?1:.86)*(1-focus);
     const width=scale*83,height=scale*54;
     b.rect=focus<.3&&x>width*.5&&x<w-width*.5?{species:bird.id,x:x-width*.5,y:y-height*.52,width,height}:null;
   }
 },herd:{targets,poke(x,y){const b=birds.find(({rect:r})=>r&&x>=r.x-4&&x<=r.x+r.width+4&&y>=r.y-4&&y<=r.y+r.height+4);return b?greet(b):null;},
   cheer(){birds.forEach(greet);},wave(){return greet(birds[0]);}},
 destroy(){for(const sheet of sheets)for(const tex of sheet)tex.destroy(false);}};
}

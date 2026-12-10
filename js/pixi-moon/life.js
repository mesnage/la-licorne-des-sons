import { MeshPlane } from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import { createRoute } from '../meadow/route.js';
import { paintedGround } from '../pixi-worlds/route.js';
export const moonRoute=createRoute('moon',paintedGround);

const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const u=clamp(x);return u*u*(3-2*u);};
export const residents=[
  ['fox','star-fox',86,830],['dragon','moon-dragon',97,1840],
  ['moth','moon-moth',38,0],['owl','comet-owl',77,0],['rabbit','moon-rabbit',69,0]
];
export function createColony(stage,textures,reduced,sleepTexture,illuminate){
 const shade=stage.brush(112,28,c=>{
   c.scale(1,.25);const g=c.createRadialGradient(56,56,1,56,56,56);
   g.addColorStop(0,'#38354fc9');g.addColorStop(1,'#38354f00');c.fillStyle=g;c.fillRect(0,0,112,112);
 });
 const group=residents.map(([name,species,height,home],i)=>{
   const shadow=stage.sprite(shade,.5,.5),tex=textures[i];
   const mesh=new MeshPlane({texture:tex,verticesX:13,verticesY:12});stage.add(mesh);
   mesh.pivot.set(tex.width*.5,tex.height);
   const buffer=mesh.geometry.getBuffer('aPosition');
   return {name,species,height,home,mesh,shadow,tw:tex.width,th:tex.height,buffer,original:buffer.data.slice(),joy:0,turn:1};
 });
 const sleeper=stage.sprite(sleepTexture,.5,1);
 const spark=stage.brush(30,30,c=>{
   c.fillStyle='#ffedb9';c.beginPath();c.moveTo(15,0);c.quadraticCurveTo(16,13,28,15);
   c.quadraticCurveTo(17,16,15,30);c.quadraticCurveTo(13,17,1,15);c.quadraticCurveTo(13,13,15,0);c.fill();
 });
 for(const a of group)a.sparks=Array.from({length:5},()=>stage.sprite(spark,.5,.5));
 let follower,rest=0,stride=0,width=0,height=0;
 function draw({time,dt,responseDt,hero,scroll,unit,top,w,h,focus,tint,night,hx,hy}){
   sleeper.visible=false; width=w;height=h;rest=hero.moving?0:rest+dt;
   const goal=hero.x+148,change=goal-(follower??goal);
   const snap=follower===undefined||Math.abs(change)>650||reduced;
   const dx=snap?0:change*(1-Math.exp(-dt*2.7));
   follower=snap?goal:follower+dx;stride+=dx/15;
   for(const a of group){
     const {name,mesh,shadow,tw,th}=a,rabbit=name==='rabbit',moth=name==='moth',bird=name==='owl';
     const base=a.home+2880*Math.round((scroll+w*unit*.5-a.home)/2880);
     const wx=rabbit?follower:moth?hero.x:base;
     const near=smooth(1-Math.abs(hero.x-wx)/390), greeting=near*smooth(rest/.9);
     const restPose=rabbit?smooth((rest-3.1)/1.8)*(1-a.joy):0;
     const motion=rabbit?Math.min(1,Math.abs(dx)/Math.max(.001,dt)/115):0;
     const turn=rabbit&&motion>.22?Math.sign(dx):hero.x>wx?1:-1;
     if(Math.abs(hero.x-wx)>35)a.turn=turn;
     const orbit=time*.84,wind=Math.cos(time*.47);
     const x=bird?((.73+time*.028)%1)*(w+230)-115:moth?hx+(63+28*(1-night))*Math.cos(orbit)/unit:(wx-scroll)/unit;
     const floor=(moonRoute.y(wx)-(rabbit?30:87)-top)/unit;
     const hop=rabbit&&!reduced?30*motion*Math.sin(stride*.42)**2:0;
     const y=bird?h*(.20+.075*wind):moth?hy+(-24+18*Math.sin(orbit*2))/unit:floor-(hop+(reduced?0:14*Math.sin(a.joy*Math.PI)))/unit;
     const size=a.height/unit*(bird?.86+.14*night:1);
     a.joy=Math.max(0,a.joy-responseDt*.91);a.wx=wx;a.box=null;
     const show=(1-focus)*(bird?.69+.31*night:1);
     mesh.visible=show>.008&&x>-size*1.5&&x<w+size*1.5;
     shadow.visible=mesh.visible&&!bird&&!moth;
     for(const star of a.sparks)star.visible=false;
     if(!mesh.visible)continue;
     const cycle=reduced?0:Math.sin(time*(moth?2.45:bird?2.1:1.55));
     const bow=name==='fox'?greeting*(1-a.joy):0;
     mesh.position.set(x,y);mesh.scale.set((bird?1:moth?Math.sign(-Math.sin(orbit))||1:a.turn)*size/th,size/th);
     mesh.alpha=show*(1-restPose);mesh.tint=tint;
     if(rabbit&&restPose>.001){
       sleeper.visible=true;sleeper.position.set(x,y);
       const k=size*.66/sleepTexture.height;
       sleeper.scale.set(k*a.turn,k*(1+.012*Math.sin(time*1.6)));
       sleeper.tint=tint;sleeper.alpha=show*restPose;
     }
     shadow.position.set(x,floor+1/unit);shadow.width=size*tw/th*(moth?.51:.83);shadow.height=shadow.width*.15;
     shadow.alpha=show*(moth?.25:.52);
     for(let j=0;j<a.original.length;j+=2){
       const ox=a.original[j],oy=a.original[j+1],u=ox/tw,v=oy/th;
       const head=smooth((u-.56)/.32)*(1-v),leg=smooth((v-.59)/.34);
       const toe=Math.sin(stride+Math.floor(u*6)*1.62)*leg*motion*.35;
       const tail=(1-smooth(u/.38))*Math.sin(time*2.2+v*4.)*(reduced?0:1);
       const wing=(moth||bird)?(1-smooth(v/.68))*(1-smooth((u-.4)/.48)):0;
       const ear=rabbit?(1-v)*(1-v)*cycle:0;
       const breathe=reduced?0:Math.sin(time*1.9+wx*.001)*.009;
       a.buffer.data[j]=ox+tw*(toe*.083+tail*.024+head*bow*.044+wing*cycle*.045+ear*.028);
       a.buffer.data[j+1]=oy+th*(head*(.28*bow+.25*restPose)-Math.max(0,toe)*.079+
         wing*cycle*(moth?.13:.19)+(1-v)*(restPose*.17+breathe-.095*a.joy)+tail*.012);
     }
     a.buffer.update();
     const breath=name==='dragon'&&!reduced?Math.max(0,Math.sin(time*1.14))**6:0;
     const shimmer=Math.max(a.joy,breath);
     if(shimmer>.01){
       for(const [i,star] of a.sparks.entries()){
         const age=reduced?.52:1-shimmer;
         const angle=i*2.399+wx*.012;
         star.visible=true;star.position.set(x+a.turn*size*.43+Math.cos(angle)*size*(.15+.34*age),
           y-size*.79+Math.sin(angle)*size*age*.31-age*size*.21);
         star.scale.set((.13+.14*shimmer)/unit);star.alpha=shimmer*show;
         star.tint=name==='dragon'?0xbaffe4:0xffe6ac;
       }
     }
     const wide=size*tw/th;
     const boxW=restPose>.55?size*.66*sleepTexture.width/sleepTexture.height:wide;
     const boxH=restPose>.55?size*.66:size;
     if(focus<.45)a.box={species:a.species,x:x-boxW*.5,y:y-boxH,width:boxW,height:boxH};
   }
 }
 const visible=()=>group.filter(a=>a.box&&a.box.x>=0&&a.box.x+a.box.width<=width&&a.box.y>=0&&a.box.y+a.box.height<=height);
 const respond=a=>{if(a.name==='rabbit')rest=0;a.joy=1;illuminate();return a.species;};
 return {draw,get reacting(){return group.some(a=>a.joy>0);},herd:{species:[...new Set(residents.map(a=>a[1]))],
   targets:()=>visible().slice().reverse().map(a=>a.box),
   poke(x,y,pad=10){const a=visible().reverse().find(({box:b})=>x>=b.x-pad&&x<=b.x+b.width+pad&&y>=b.y-pad&&y<=b.y+b.height+pad);
     return a?respond(a):null;},
   cheer(){visible().forEach(respond);},wave(x){const nearest=visible().sort((a,b)=>Math.abs(a.wx-x)-Math.abs(b.wx-x))[0];return nearest?respond(nearest):null;}
 }};
}

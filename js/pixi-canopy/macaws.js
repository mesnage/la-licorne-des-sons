import {Container,Rectangle,Texture} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import {paintPerch,gripAt,roostSite,root,grips,perchWidth,perchHeight} from './perch.js';

const poses=24,cellW=160,cellH=106;
const names=['scarlet-macaw','blue-and-yellow-macaw'];
const wrap=x=>x-Math.floor(x);

function flightSheet(stage,body,wing){
 const atlas=stage.brush(cellW*6,cellH*4,c=>{
   for(let i=0;i<poses;i++){
     c.save();c.translate((i%6)*cellW+5,Math.floor(i/6)*cellH+52);
     const phase=i/poses*2*Math.PI,beat=Math.cos(phase),reach=.80+.18*Math.sin(phase);
     function pinion(far){
       c.save();c.translate(88,0);
       // Foreshortening the far wing exposes its primaries on the opposite side.
       c.transform(far?-.59:reach,0,far?-.12:.12,beat*(far?.70:.91),0,0);
       c.globalAlpha=far?.89:1;c.drawImage(wing,-73,-49,77,53);c.restore();
     }
     pinion(true);c.drawImage(body,0,-13,133,30);pinion(false);
     c.restore();
   }
 });
 atlas.source.autoGenerateMipmaps=true;atlas.source.style.mipmapFilter='linear';
 return Array.from({length:poses},(_,i)=>new Texture({source:atlas.source,frame:new Rectangle(i%6*cellW,Math.floor(i/6)*cellH,cellW,cellH)}));
}

export function macaws(stage,plumage,portraits,bark,reduced){
 for(const tex of portraits){tex.source.autoGenerateMipmaps=true;tex.source.style.mipmapFilter='linear';}
 const sheets=plumage.map(([body,wing])=>flightSheet(stage,body.source.resource,wing.source.resource));
 const perch=paintPerch(stage,bark),visits=new Map();
 let boxes=[],joy=0;
 function flight(count,depth,direction,initial){
   if(reduced)return ()=>{};
   const birds=Array.from({length:count},()=>stage.sprite(sheets[0][0],.57,.49));
   return ({w,h,unit,scroll,time,night,focus})=>{
     const span=242+depth*440,view=w*unit,period=Math.max(1490,view+span+180);
     const speed=48+depth*72,margin=(period-view)*.5;
     const travel=initial*period+time*speed-direction*scroll*depth;
     const leader=direction>0?wrap(travel/period)*period-margin:view+margin-wrap(travel/period)*period;
     for(const [i,b] of birds.entries()){
       // Loose pairs share a flight line. Their individual beats and bank angles follow the turn down the flock.
       const pair=Math.floor(i/2),order=i/(count-1),seed=wrap(Math.sin(i*17.34+depth)*492.829);
       const turn=time*.44-order*2.6+initial*7;
       const pairY=Math.sin(pair*9.37+initial)*22+(i%2?7:-7);
       const x=(leader+direction*((order-.5)*span+11*Math.sin(turn+seed)))/unit;
       const y=h*(.15+depth*.28)+(32*Math.sin(turn)+pairY+3*Math.sin(turn*1.6+seed))/unit;
       // Four complete beats finish at the same spread-wing pose that
       // begins the glide. Pairs share the glide, with a slight stagger.
       const rate=1.86+.25*wrap(pair*.618+depth);
       const cycle=wrap((time*rate+pair*.93+seed*.25)/6);
       const beat=Math.min(4,cycle*6);
       const tex=(4+Math.round(beat*poses))%poses;
       b.texture=sheets[(pair+(direction>0?0:1))%3===0?1:0][tex];
       const length=(29+depth*64)*(.8+.34*seed)/unit,scale=length/cellW;
       b.scale.set(direction*scale,scale);
       b.rotation=direction*Math.atan2(14*Math.cos(turn),speed);
       b.position.set(x,y);b.alpha=(.68+depth*.42)*(1-focus)*(1-night);
       b.visible=x>-length&&x<w+length&&b.alpha>.025;
     }
   };
 }
 function residents(){
   const seats=[],group=new Container();stage.add(group);
   function addSeat(){
     const wood=stage.sprite(perch,root[0]/perchWidth,root[1]/perchHeight);
     const shadow=stage.sprite(contact,.5,.5);
     const bird=stage.sprite(portraits[0],.71,.56);
     const flyer=stage.sprite(sheets[0][0],.63,.5);
     group.addChild(wood,shadow,bird,flyer);
     return {wood,shadow,bird,flyer};
   }
   const contact=stage.brush(40,12,c=>{
     c.scale(1,.30);
     const g=c.createRadialGradient(20,20,.5,20,20,18);
     g.addColorStop(0,'#2d301dc0');g.addColorStop(1,'#2d301d00');
     c.fillStyle=g;c.fillRect(0,0,40,40);
   });
   return ({w,h,unit,scroll,top,time,dt,night,focus,tint})=>{
     joy=Math.max(0,joy-dt*.72);boxes=[];
     const start=Math.floor((scroll-320)/640)-1,count=Math.ceil(w*unit/640)+3;
     while(seats.length<count)seats.push(addSeat());
     seats.forEach(({wood,shadow,bird,flyer},i)=>{
       const halt=start+i,site=roostSite(halt);
       const show=i<count&&halt>=0&&site.x+240>scroll&&site.x-190<scroll+w*unit&&focus<.995;
       wood.visible=bird.visible=shadow.visible=flyer.visible=show;if(!show)return;
       const which=halt%2===0?1:0,visit=visits.get(halt);
       const side=visit?.side??0;
       const a=gripAt(site,side),b=gripAt(site,1-side);
       const elapsed=visit?.start!=null?Math.max(0,time-visit.start):0;
       const flight=Math.min(1,Math.max(0,(elapsed-.10)/.82));
       const wingbeat=Math.min(1,flight/.105,(1-flight)/.12);
       const arc=4*flight*(1-flight);
       const u=flight*flight*(3-2*flight),height=(87+8*which)/unit;
       const x=(a.x+(b.x-a.x)*u-scroll)/unit;
       const foot=(a.y+(b.y-a.y)*u-top)/unit;
       wood.position.set((site.x-scroll)/unit,(site.y-top)/unit);
       wood.scale.set(site.dir*site.scale/(2*unit),site.scale/(2*unit));wood.tint=tint;wood.alpha=1-focus;
       // A contact shadow belongs to a grip, never the gap between the twigs.
       const support=flight<.5?a:b;
       shadow.position.set((support.x-scroll)/unit,(support.y-top+1)/unit);shadow.width=height*.24;shadow.height=height*.063;
       shadow.alpha=(1-focus)*(1-wingbeat)*(.68-.24*night);
       const facing=b.x>=a.x?1:-1;
       const birdY=foot-arc*(59+4*which)/unit;
       const crouch=elapsed>0&&elapsed<.10?.085*Math.sin(Math.PI*elapsed/.10):0;
       flyer.visible=wingbeat>.002;
       if(flyer.visible){
         flyer.texture=sheets[which][Math.floor(wrap(flight*2.9)*poses)];
         const scale=height*.97/cellW;
         flyer.scale.set(facing*scale,scale);flyer.rotation=-facing*Math.cos(flight*Math.PI)*.34;
         flyer.position.set(x,birdY-height*.24);flyer.alpha=wingbeat*(1-focus);flyer.tint=tint;
       }
       bird.visible=wingbeat<.998;
       if(bird.visible){
         bird.texture=portraits[which];bird.anchor.set(which?.692:.708,.567);
         const scale=height/bird.texture.height;
         const breath=reduced?0:.006*Math.sin(time*1.53+halt);
         const settle=flight>.82?.05*Math.sin(Math.PI*(flight-.82)/.18):0;
         const bow=reduced?0:Math.sin(joy*Math.PI)*.048;
         // Turn in the air so the planted tail and beak never teleport at takeoff.
         const heading=flight>.5?facing:visit?.heading??site.dir;
         bird.scale.set(heading*scale,scale*(1+breath-settle-bow-crouch));
         bird.rotation=reduced?0:.014*Math.sin(time*.76+halt)*Math.pow(.5+.5*Math.sin(time*.39+halt),5);
         bird.position.set((support.x-scroll)/unit,(support.y-top)/unit);bird.alpha=(1-wingbeat)*(1-focus);bird.tint=tint;
       }
       if(flight===1){visit.side=1-side;visit.heading=facing;visit.start=null;}
       if(x>6&&x<w-6&&focus<.2){
         const rect={x:x-height*.36,y:birdY-height*.54,width:height*.65,height:height*.66,species:names[which],halt,time};
         if(rect.y<h&&rect.y+rect.height>0)boxes.push(rect);
       }
     });
   };
 }
 function guests(target,count=2){
   return portraits.slice(0,count).map((tex,i)=>{
     const g=document.createElement('div'),c=document.createElement('canvas'),twig=document.createElement('canvas');
     const grip=grips[0],ratio=.38,w=60,h=w*tex.height/tex.width;
     twig.width=perchWidth*2;twig.height=perchHeight*2;twig.getContext('2d').drawImage(perch.source.resource,0,0);
     twig.style.cssText='position:absolute;width:'+perchWidth*ratio+'px;height:'+perchHeight*ratio+'px;left:'+(-root[0]*ratio)+'px;top:'+(-root[1]*ratio)+'px';
     c.width=tex.width;c.height=tex.height;c.getContext('2d').drawImage(tex.source.resource,0,0);
     c.style.cssText='position:absolute;width:'+w+'px;height:'+h+'px;left:'+((grip[0]-root[0])*ratio-w*(i?.692:.708))+'px;top:'+((grip[1]-root[1])*ratio-h*.567)+'px;transform-origin:'+(i?69.2:70.8)+'% 56.7%';
     g.className='A';g.style.display='none';g.append(twig,c);target.append(g);
     return {root:g,small:false,hide(){g.style.display='none';},remove(){g.remove();},
       place(x,y,k,facing,t,cheer){g.style.display='';g.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+facing*k+','+k+')';c.style.transform='scaleY('+(reduced?1:1-.055*cheer+.006*Math.sin(t*1.2))+')';}};
   });
 }
 function signal(){joy=1;}
 return {flight,residents,reacting:()=>joy>0,fauna:{species:names,update(){},guests,
   targets:()=>boxes.map(({x,y,width,height,species})=>({x,y,width,height,species})),
   poke(x,y){
     const hit=boxes.find(r=>x>=r.x-5&&x<=r.x+r.width+5&&y>=r.y-5&&y<=r.y+r.height+5);
     if(!hit)return null;
     const visit=visits.get(hit.halt)??{side:0,start:null};
     if(!reduced&&visit.start===null){visit.start=hit.time;visits.set(hit.halt,visit);}
     signal();return hit.species;
   },
   cheer:signal,wave(){if(!boxes.length)return null;signal();return boxes[0].species;},
   destroy(){visits.clear();for(const sheet of sheets)for(const frame of sheet)frame.destroy(false);}
 }};
}

import {Rectangle,Texture} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import {route} from './bough.js';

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

export function macaws(stage,plumage,portraits,reduced){
 for(const tex of portraits){tex.source.autoGenerateMipmaps=true;tex.source.style.mipmapFilter='linear';}
 const sheets=plumage.map(([body,wing])=>flightSheet(stage,body.source.resource,wing.source.resource));
 let boxes=[],joy=0;
 function flight(count,depth,direction,initial){
   const birds=Array.from({length:count},()=>stage.sprite(sheets[0][0],.52,.49));
   return ({w,h,unit,scroll,time,night,focus})=>{
     const span=Math.max(w*.42,h*.46),margin=span*.65+35,period=w+2*margin;
     const travel=initial+time*(depth+.34)*42/period-direction*scroll*depth/(unit*period);
     const leader=direction>0?-margin+wrap(travel)*period:w+margin-wrap(travel)*period;
     for(const [i,b] of birds.entries()){
       const order=i/(count-1),seed=wrap(Math.sin(i*17.34+depth)*492.829),phase=time*(2.15+.42*seed)+seed*4.;
       const wave=time*.66-order*3.4+initial*8.;
       const lift=Math.sin(Math.PI*Math.min(1,joy*(1.12-.25*order)));
       const x=leader+direction*((order-.5)*span+Math.sin(wave+seed)*7/unit);
       const y=h*(.16+depth*.28+.058*Math.sin(wave)+.038*Math.sin(order*7.+initial)+.058*(seed-.5))-
         lift*32*(.5+seed)/unit+Math.cos(phase*.9)*3/unit;
       const glide=Math.sin(time*.49+seed*3.+order*4.)>.48&&joy<.1;
       const frames=sheets[(Math.floor(i/4)+(direction>0?0:1))%3===0?1:0];
       b.texture=frames[reduced||glide?4:Math.floor(wrap(phase)*poses)];
       const length=(24+depth*58)*(.79+.42*seed)/unit,scale=length/cellW;
       b.scale.set(direction*scale,scale);b.rotation=direction*(.083*Math.cos(wave)-lift*.15);
       b.position.set(x,y);b.alpha=(.71+depth*.35)*(1-focus)*(1-night);
       b.visible=x>-length&&x<w+length&&b.alpha>.025;
     }
   };
 }
 function residents(){
   const birds=Array.from({length:4},()=>stage.sprite(portraits[0],.72,.60));
   return ({w,h,unit,scroll,top,time,dt,night,focus,tint})=>{
     joy=Math.max(0,joy-dt*.72);boxes=[];
     const start=Math.floor((scroll-120)/640);
     for(const [i,b] of birds.entries()){
       const halt=start+i,wx=320+halt*640+168,which=((halt%2)+2)%2===0?1:0;
       b.texture=portraits[which];
       const height=(86+8*which)/unit,width=height*b.texture.width/b.texture.height;
       const bounce=reduced?0:Math.sin(joy*Math.PI)*16/unit;
       // The feet of the painted portraits are 60% down their silhouette.
       b.anchor.set(.71,.61);b.width=width;b.height=height*(1+.012*Math.sin(time*1.7+halt));
       b.position.set((wx-scroll)/unit,(route.y(wx)-top-18)/unit-bounce);
       b.rotation=-.035*Math.sin(time*.81+halt)-joy*.11;b.tint=tint;
       b.alpha=1-focus;b.visible=halt>=0&&b.x>-width&&b.x<w+width&&focus<.99;
       if(b.visible&&b.x>6&&b.x<w-6&&focus<.2){
         const rect={x:b.x-width*.38,y:b.y-height*.55,width:width*.66,height:height*.65,species:names[which]};
         if(rect.y<h&&rect.y+rect.height>0)boxes.push(rect);
       }
     }
   };
 }
 function guests(target,count=2){
   return portraits.slice(0,count).map(tex=>{
     const root=document.createElement('div'),c=document.createElement('canvas');
     c.width=tex.width;c.height=tex.height;c.getContext('2d').drawImage(tex.source.resource,0,0);
     root.className='A';root.style.display='none';c.style.cssText='position:absolute;width:60px;height:77px;left:-42px;top:-47px';
     root.append(c);target.append(root);
     return {root,small:false,hide(){root.style.display='none';},remove(){root.remove();},
       place(x,y,k,facing,t,cheer){root.style.display='';root.style.transform='translate3d('+x+'px,'+(y-cheer*9*k)+'px,0) scale('+facing*k+','+k+')';c.style.transform='rotate('+(reduced?0:2*Math.sin(t*.92))+'deg)';}};
   });
 }
 function signal(){joy=1;}
 return {flight,residents,reacting:()=>joy>0,fauna:{species:names,update(){},guests,targets:()=>boxes,
   poke(x,y){const b=boxes.find(r=>x>=r.x-5&&x<=r.x+r.width+5&&y>=r.y-5&&y<=r.y+r.height+5);if(!b)return null;signal();return b.species;},
   cheer:signal,wave(){if(!boxes.length)return null;signal();return boxes[0].species;},
   destroy(){for(const sheet of sheets)for(const frame of sheet)frame.destroy(false);}
 }};
}

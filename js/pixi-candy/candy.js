import {createPaintedStage} from '../pixi-stage.js';
import {route,stroll} from './wafer.js';
import {lightCast} from '../pixi-jungle/cast.js';
import {cookie,pour} from './confection.js';


const sky=`
precision highp float;
in vec2 vScreen;out vec4 finalColor;
uniform sampler2D uPainting;
uniform vec2 uSize;
uniform vec4 uCamera,uWeather;
void main(){
 vec2 screen=vScreen*uSize*uCamera.y;
 float x=screen.x+uCamera.x,y=screen.y+uCamera.z,t=uWeather.x,n=uWeather.y;
 float base=max(355.-uCamera.z,285.);
 // Keep both borders outside the view. The distant village never mirrors
 // or doubles back when we cross a halt or reverse direction.
 float width=max(base*3.48,uSize.x*uCamera.y*1.21);
 float travel=max(0.,uCamera.x);
 float p=(screen.x+(width-uSize.x*uCamera.y)*travel/(3900.+travel))/width;
 vec2 uv=vec2(p,screen.y/base*.716);
 vec3 village=texture(uPainting,uv).rgb;
 // Diagonal bands of sunlight cross the valley behind the foreground.
 float beam=sin(9.*p+uv.y*3.+.24*sin(t*.36));
 village+=vec3(.095,.065,.028)*pow(max(0.,beam),6.)*(1.-n);
 float dusk=uWeather.w;
 village=mix(village,village*vec3(1.,.72,.69)+vec3(.11,.017,.024),dusk*.82);
 vec2 lawn=abs(mod(vec2(x/570.,y/152.),2.)-1.);
 vec3 floorColor=texture(uPainting,vec2(.24+.54*lawn.x,.806+.18*lawn.y)).rgb;
 vec3 col=mix(village,floorColor,smoothstep(.763,.95,uv.y));
 float d=abs(y-497.-17.*sin(x/210.));
 float edge=d+2.*cos(x*.115);
 vec3 cookie=vec3(.90,.59,.32)+.054*cos((x+y)*.19)*cos((x-y)*.19);
 cookie+=.08*cos(d*.034);
 vec2 grid=abs(fract(vec2(x+y,x-y)/32.)-.5);
 cookie-=.092*(1.-smoothstep(.01,.085,min(grid.x,grid.y)));
 cookie+=.026*sin(x*2.7+y)*cos(y*2.1);
 cookie=mix(cookie,vec3(1.,.86,.68),smoothstep(37.,42.,edge));
 cookie=mix(cookie,vec3(1.,.945,.83),smoothstep(41.,44.,edge));
 cookie=mix(cookie,vec3(.68,.32,.21),smoothstep(51.,56.,edge));
 col=mix(col,cookie,(1.-smoothstep(55.,60.,edge))*(1.-uWeather.z));
 float warm=smoothstep(.44,.67,uv.y)*(1.-smoothstep(.68,.74,uv.y))*smoothstep(.14,.46,col.r-col.b);
 col*=mix(vec3(1.),vec3(.47,.43,.70),n*(1.-warm*.85));
 col+=vec3(.19,.084,.013)*warm*n*(.9+.1*sin(t*3.));
 // Light stays in the three cottage windows as the camera travels.
 vec2 pane=(uv-vec2(.335,.34))*vec2(2.5,1.);
 vec2 left=(uv-vec2(.20,.546))*vec2(2.5,1.);
 vec2 right=(uv-vec2(.386,.54))*vec2(2.5,1.);
 float glow=exp(-dot(pane,pane)*164.)+exp(-dot(left,left)*205.)+exp(-dot(right,right)*226.);
 col+=vec3(.65,.38,.09)*glow*n*(.95+.05*sin(t*2.7));
 finalColor=vec4(col,1.);
}`;

function biscuit(el,g,k){
 const fill=['#ffd3db','#d4fff2','#fff0bc'][k];
 for(const [r,col] of [[53,'#88401c'],[50,'#e89440'],[44,fill]]){
   el('circle',{cx:0,cy:-46,r,fill:col,class:r===44?'body':''},g);
 }
 el('circle',{cx:0,cy:-46,r:48,stroke:'white','stroke-width':3,'stroke-dasharray':'3 6',fill:'none'},g);
 el('circle',{cx:0,cy:-46,r:54,class:'ring',stroke:'#c63455','stroke-width':5,fill:'none',opacity:0},g);
}
function cottage({el,g,dw,dh}){
 const w=dw*.59;
 el('rect',{x:-w,y:-dh*1.08,width:2*w,height:1.08*dh,rx:9,fill:'#b75b2e',stroke:'#803623','stroke-width':4},g);
 el('path',{d:'M'+(-w*1.16)+' '+(-dh)+'L0 '+(-dh*1.38)+'L'+w*1.16+' '+(-dh)+'Z',fill:'#dd4752',stroke:'#fff8eb','stroke-width':8,'stroke-linejoin':'round'},g);
 for(const d of [-1,1])for(let i=0;i<9;i++)el('circle',{cx:d*w*.91,cy:-dh*(.07+i*.107),r:dw*.052,fill:i%2?'#ff5362':'#fffbdd'},g);
}
export async function createCandy(view,reduced,preview){
 const stage=await createPaintedStage(view,['assets/storybook/candy.webp','assets/pixi-candy/confiserie.webp'],sky);
 const colors=['#ec3155','#21adae','#9d51cd'];
 const sheet=stage.textures[0].source.resource;
 const tile=(x,y,w,h)=>stage.brush(w,h,c=>c.drawImage(sheet,x,y,w,h,0,0,w,h));
 const pops=[tile(565,59,395,398),tile(1077,57,403,402)];
 const treats=[tile(6,562,492,410),tile(507,560,510,412),tile(1041,530,468,457)];
 const stick=stage.brush(22,270,c=>{
   c.fillStyle='#ab5247';c.fillRect(0,0,22,270);c.fillStyle='#fff9dc';c.fillRect(3,0,16,268);
   for(let i=0;i<270;i+=31){c.fillStyle='#fa637b';c.beginPath();c.moveTo(3,i);c.lineTo(19,i+9);c.lineTo(19,i+24);c.lineTo(3,i+15);c.fill();}
 });
 const shadow=stage.brush(140,32,c=>{
   c.scale(1,.22);const g=c.createRadialGradient(70,70,0,70,70,70);
   g.addColorStop(0,'#742b39a8');g.addColorStop(1,'#742b3900');c.fillStyle=g;c.fillRect(0,0,140,140);
 });
 const halo=stage.brush(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64);
   g.addColorStop(0,'#ffec92aa');g.addColorStop(.42,'#ffca7144');g.addColorStop(1,'#ffca7100');
   c.fillStyle=g;c.fillRect(0,0,128,128);
 });
 const items=[];
 function add(kind,home,size,tex,back=false){
   const shade=stage.sprite(shadow,.5,.5),pole=kind==='pop'?stage.sprite(stick,.5,1):null;
   const glow=pole?stage.sprite(halo,.5,.5):null;
   const body=stage.sprite(tex,.5,pole?.5:1);
   items.push({kind,home,size,back,shade,pole,body,glow,boost:0,angle:0,clock:items.length*1.73});
 }
 for(let i=0;i<8;i++)add('pop',52+320*i+(i%4===2?145:0),90+23*(i%3),pops[i%2],true);
 for(let i=0;i<2;i++)add('chocolate',674+i*1280,252,stage.brush(512,576,()=>{}));
 for(let i=0;i<5;i++)add('gingerbread',468+i*512,92+i%3*13,stage.brush(260,280,()=>{}));
 for(let i=0;i<12;i++)add('pop',115+i*213,52+11*(i%4),pops[(i+1)%2]);
 // A nearer bank of sugared fruit jellies frames the lower edge.
 const sweets=Array.from({length:24},(_,i)=>({
   shadow:stage.sprite(shadow,.5,.5),body:stage.sprite(treats[(i+Math.floor(i/4))%3],.5,1)
 }));
 const stars=Array.from({length:reduced?0:24},(_,i)=>stage.sprite(pops[i%2],.5,.5));
 let grade,time=0,focus=0,burst=0,origin,targets=[];
 function play(item){
   if(!item)return null;
   if(!reduced){item.boost=1;
     origin={x:item.wx,y:item.base-item.size*(item.pole?1.12:.64)};burst=1;}
   return item.kind;
 }
 const herd={
   species:['gingerbread'],targets:()=>targets.filter(b=>b.species==='gingerbread'),
   poke(x,y){return play([...items].reverse().find(a=>{
     const b=a.box;return b&&x>b.x-8&&x<b.x+b.width+8&&y>b.y-8&&y<b.y+b.height+8;
   }));},
   cheer(){items.filter(a=>a.box&&a.kind==='gingerbread').forEach(play);},
   wave(){return play(items.find(a=>a.box&&a.kind==='gingerbread'));}
 };
 const fauna={...herd,guests:()=>[],destroy(){},update(){}};
 function draw({dt=0,scroll=0,top=0,unit=1,hero={x:320},question=false,progress=0}){
   dt=reduced?0:Math.max(0,dt);
   time+=dt;burst=Math.max(0,burst-dt*.84);
   focus=dt?focus+(Number(question)-focus)*(1-Math.exp(-7*dt)):Number(question);
   const w=view.clientWidth,h=view.clientHeight;
   const stop=Math.max(0,(hero.x-320)/640);
   const day=preview?progress:stop&&stop%10===0?1:stop%10/10;
   const night=Math.max(0,Math.min(1,(day-.55)*2.3))*(1-.5*focus);
   const dusk=Math.exp(-((day-.62)**2)*52);
   grade?.(.65*night+.11*dusk);stage.weather.set([time,night,focus,dusk]);stage.camera.set([scroll,unit,top,0]);
   const tint=((255-76*night)<<16)|((255-84*night)<<8)|255;
   targets=[];
   for(const [i,a] of items.entries()){
     const {home,body,pole,shade,size,kind}=a;
     const walker=kind==='gingerbread',back=a.back;
     a.boost=Math.max(0,a.boost-dt*.96);
     if(!a.boost)a.clock+=dt;
     const walk=walker?stroll(a.clock,size):null;
     const lane=home+2560*Math.round((scroll+w*unit*.5-home)/2560);
     const wx=lane+(walk?.dx??0);
     const base=back?362:walker?route.y(wx)-77:pole?route.y(wx)+195+20*Math.sin(i):384;
     const x=(wx-scroll)/unit,y=(base-top)/unit;
     const s=size/unit;
     a.wx=wx;a.base=base;a.box=null;
     const wasVisible=body.visible;
     body.visible=shade.visible=focus<.99&&x>-s&&x<w+s;
     if(pole)a.glow.visible=pole.visible=body.visible;
     if(!body.visible)continue;
     const joy=Math.sin(Math.PI*a.boost);
     shade.position.set(x,y);shade.width=s*(walker?.76:pole?.52:.76);
     shade.height=s*(walker?.15:.083);shade.alpha=(1-focus)*(walker?1-.56*joy:1);
     if(walker){
       if(!a.painted||dt||!wasVisible)cookie(body.texture,walk.distance,colors[i%3],joy,wx,size);
       body.anchor.set(.5,269/280);body.scale.set(s/268);
       body.position.set(x,y-s*.29*joy);
     }else if(pole){
       pole.position.set(x,y);pole.width=s*.108;pole.height=s*1.13;pole.tint=tint;pole.alpha=1-focus;
       body.position.set(x,y-s*1.12);body.width=body.height=s;
       a.glow.position.copyFrom(body.position);a.glow.width=a.glow.height=2.24*s;
       a.glow.alpha=(night*.88+.35*joy)*(1-focus);
       a.angle+=dt*13*a.boost*a.boost;body.rotation=a.angle*(i%2?1:-1);
     }else{
       if(!a.painted||dt||!wasVisible)pour(body.texture,sheet,time,a.boost);
       body.anchor.set(.5,565/576);body.position.set(x,y);body.width=s*512/576;body.height=s;
     }
     a.painted=true;
     body.tint=pole?0xffffff-(Math.round(night*21)<<8)-Math.round(night*42):tint;body.alpha=1-focus;
     const box={species:kind,x:x-body.width/2,y:body.y-s*(pole?.5:1),width:body.width,height:s};
     if(!question&&x>=0&&x<w){a.box=box;targets.push(box);}
   }
   for(const [i,{body,shadow}] of sweets.entries()){
     const row=i>=12?1:0;
     const home=216+(i%12)*213+row*105+18*Math.sin(i*42);
     const wx=home+2560*Math.round((scroll+w*unit*.5-home)/2560);
     const y=route.y(wx)+209+row*169+14*Math.sin(i*37);
     const width=(104+22*Math.cos(i*13.8)+row*54)/unit;
     shadow.position.set((wx-scroll)/unit,(y-top)/unit);
     shadow.width=width*1.21;shadow.height=width*.22;shadow.alpha=1-focus;
     body.position.set(shadow.x,shadow.y+.05*width);
     body.width=width;body.height=width*body.texture.height/body.texture.width;
     body.tint=tint;body.alpha=1-focus;
   }
   for(const [i,s] of stars.entries()){
     const u=1-burst;
     s.visible=burst>0&&focus<.3;
     if(!s.visible)continue;
     s.position.set((origin.x-scroll+Math.sin(i*7)*u*171)/unit,(origin.y-top+u*(u*370-220-i%11*21))/unit);
     s.rotation=i+u*7;s.width=s.height=(10+i%6*3)/unit;s.alpha=Math.min(1,burst*3);
   }
   stage.render(w,h);
 }
 draw({});
 return {cheer(){items.filter(a=>a.box&&a.kind!=='gingerbread').forEach(play);},lightCast(...args){grade=lightCast(...args);},draw,ownsArrivalLight:true,companionLane:10,route,herd,fauna,paintBlock:biscuit,paintHouse:cottage,road:'gpu',destroy:stage.destroy,
   dressFork(parts){parts.paths.setAttribute('opacity','0');parts.deco.setAttribute('display','none');}};
}

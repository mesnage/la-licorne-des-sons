import {createPaintedStage} from '../pixi-stage.js';
import {createRoute} from '../meadow/route.js';
import {lightCast} from '../pixi-jungle/cast.js';
import {cookie,swirl,fountain} from './confection.js';

const route=createRoute('candy',x=>497+17*Math.sin(x/210),{total:0});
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
 float width=max(uSize.x*uCamera.y,base*3.48);
 float p=screen.x/width+(.5-.48*cos(uCamera.x*.00065))*(1.-uSize.x*uCamera.y/width);
 vec2 uv=vec2(p,screen.y/base*.716);
 vec3 village=texture(uPainting,uv).rgb;
 vec2 lawn=abs(mod(vec2(x/570.,y/152.),2.)-1.);
 vec3 floorColor=texture(uPainting,vec2(.24+.54*lawn.x,.806+.18*lawn.y)).rgb;
 vec3 col=mix(village,floorColor,smoothstep(.763,.95,uv.y));
 float d=abs(y-497.-17.*sin(x/210.));
 float edge=d+3.*cos(x*.115);
 vec3 cookie=vec3(.90,.59,.32)+.054*cos((x+y)*.19)*cos((x-y)*.19);
 cookie+=.08*cos(d*.034);
 cookie=mix(cookie,vec3(1.,.945,.83),smoothstep(41.,44.,edge));
 cookie=mix(cookie,vec3(.68,.32,.21),smoothstep(51.,56.,edge));
 col=mix(col,cookie,(1.-smoothstep(55.,60.,edge))*(1.-uWeather.z));
 float warm=smoothstep(.44,.67,uv.y)*(1.-smoothstep(.68,.74,uv.y))*smoothstep(.14,.46,col.r-col.b);
 col*=mix(vec3(1.),vec3(.47,.43,.70),n*(1.-warm*.85));
 col+=vec3(.19,.084,.013)*warm*n*(.9+.1*sin(t*3.));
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
 const stage=await createPaintedStage(view,['assets/storybook/candy.webp'],sky);
 const colors=['#ec3155','#21adae','#9d51cd'];
 const pops=colors.map(col=>stage.brush(256,256,c=>swirl(c,col)));
 const stick=stage.brush(22,270,c=>{
   c.fillStyle='#ab5247';c.fillRect(0,0,22,270);c.fillStyle='#fff9dc';c.fillRect(3,0,16,268);
   for(let i=0;i<270;i+=31){c.fillStyle='#fa637b';c.beginPath();c.moveTo(3,i);c.lineTo(19,i+9);c.lineTo(19,i+24);c.lineTo(3,i+15);c.fill();}
 });
 const shadow=stage.brush(140,32,c=>{
   c.scale(1,.22);const g=c.createRadialGradient(70,70,0,70,70,70);
   g.addColorStop(0,'#742b39a8');g.addColorStop(1,'#742b3900');c.fillStyle=g;c.fillRect(0,0,140,140);
 });
 const figures=colors.map(col=>Array.from({length:17},(_,j)=>stage.brush(260,268,c=>cookie(c,j*Math.PI/8,col,j===16))));
 const chocolate=stage.brush(540,640,c=>fountain(c,0,0));
 const items=[];
 function add(kind,home,size,tex,rate=1){
   const shade=stage.sprite(shadow,.5,.5),pole=kind==='pop'?stage.sprite(stick,.5,1):null;
   const body=stage.sprite(tex,.5,pole?.5:1);
   items.push({kind,home,size,shade,pole,body,rate,boost:0,angle:0});
 }
 for(let i=0;i<8;i++)add('pop',72+320*i,88+31*(i%3),pops[i%3],.65);
 for(let i=0;i<2;i++)add('chocolate',674+i*1280,239,chocolate);
 for(let i=0;i<5;i++)add('gingerbread',468+i*512,92+i%3*13,figures[i%3][0]);
 for(let i=0;i<12;i++)add('pop',115+i*213,49+14*(i%4),pops[(i+1)%3]);
 // A nearer bank of sugared fruit jellies frames the lower edge.
 const drops=colors.map((color,i)=>stage.brush(124,114,c=>{
   const g=c.createRadialGradient(36,28,5,62,54,62);
   g.addColorStop(0,'#fff8c6');g.addColorStop(.55,color);g.addColorStop(1,'#923454');
   c.beginPath();c.moveTo(6,87);c.bezierCurveTo(13,-22,108,-22,118,87);
   c.bezierCurveTo(118,116,6,116,6,87);c.fillStyle=g;c.fill();c.clip();
   for(let j=1;j<680;j++){
     c.fillStyle=j%4?'#fffbd684':'#9f413146';
     c.fillRect((j*71.7+i)%124,53+53*Math.sin(j*17.352),2,2);
   }
 }));
 const sweets=Array.from({length:48},(_,i)=>stage.sprite(drops[i%3],.5,1));
 const stars=Array.from({length:reduced?0:50},(_,i)=>stage.sprite(pops[i%3],.5,.5));
 let grade,time=0,focus=0,burst=0,origin,targets=[];
 function play(item){
   if(!item)return null;
   if(!reduced){item.boost=1;origin=item;burst=1;}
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
   if(reduced)dt=0;
   time+=dt;burst=Math.max(0,burst-dt*.84);
   focus=dt?focus+(Number(question)-focus)*(1-Math.exp(-7*dt)):Number(question);
   const w=view.clientWidth,h=view.clientHeight;
   const stop=Math.max(0,(hero.x-320)/640);
   const day=preview?progress:stop&&stop%10===0?1:stop%10/10;
   const night=Math.max(0,Math.min(1,(day-.55)*2.3))*(1-.5*focus);
   grade?.(.65*night);stage.weather.set([time,night,focus,0]);stage.camera.set([scroll,unit,top,0]);
   const tint=((255-76*night)<<16)|((255-84*night)<<8)|255;
   targets=[];
   if(dt){
     fountain(chocolate.source.resource.getContext('2d'),time,Math.max(...items.filter(a=>a.kind==='chocolate').map(a=>a.boost)));
     chocolate.source.update();
   }
   for(const [i,a] of items.entries()){
     const {home,body,pole,shade,size,rate,kind}=a;
     const walker=kind==='gingerbread',back=rate<1;
     const phase=time*.87+i*2.7;
     const lane=home+2560*Math.round((scroll*rate+w*unit*.5-home)/2560);
     const wx=lane+(walker?106*Math.sin(phase):0);
     const base=back?359:walker?route.y(wx)-74:pole?route.y(wx)+195+20*Math.sin(i):384;
     const x=(wx-scroll*rate)/unit,y=(base-top)/unit;
     const s=size/unit;
     a.boost=Math.max(0,a.boost-dt*.96);
     a.box=null;
     body.visible=shade.visible=focus<.99&&x>-s&&x<w+s;
     if(pole)pole.visible=body.visible;
     if(!body.visible)continue;
     shade.position.set(x,walker?y-.03*s:y);shade.width=s*1.12;shade.height=s*.17;shade.alpha=1-focus;
     if(walker){
       const dir=Math.cos(phase)>0?1:-1;
       const frame=reduced?0:a.boost>0?16:Math.floor((wx*dir+50000)/5)%16;
       body.texture=figures[i%3][frame];body.scale.set(dir*s/268,s/268);
       body.position.set(x,y-s*.28*Math.sin(Math.PI*a.boost));
     }else if(pole){
       pole.position.set(x,y);pole.width=s*.108;pole.height=s*1.13;pole.tint=tint;pole.alpha=1-focus;
       body.position.set(x,y-s*1.12);body.width=body.height=s;
       a.angle+=dt*(.24+10*a.boost);body.rotation=a.angle*(i%2?1:-1);
     }else{
       body.position.set(x,y+8/unit);body.width=s*540/640;body.height=s;
     }
     body.tint=tint;body.alpha=1-focus;
     const box={species:kind,x:x-body.width/2,y:body.y-s*(pole?.5:1),width:body.width,height:s};
     if(!question&&x>=0&&x<w){a.box=box;targets.push(box);}
   }
   for(const [i,s] of sweets.entries()){
     const row=i>=24?1:0;
     const home=254+Math.floor(i%24/3)*320+row*118+i%3*37;
     const wx=home+2560*Math.round((scroll+w*unit*.5-home)/2560);
     const y=route.y(wx)+204+row*159+12*Math.sin(i*37);
     s.position.set((wx-scroll)/unit,(y-top)/unit);
     s.scale.set((.38+.14*Math.sin(i*16)+row*.32)/unit);
     s.tint=tint;s.alpha=1-focus;
   }
   for(const [i,s] of stars.entries()){
     const u=1-burst;
     s.visible=burst>0&&!!origin?.box;
     if(!s.visible)continue;
     const b=origin.box;
     s.position.set(b.x+b.width*.5+Math.sin(i*7)*u*219/unit,b.y+b.height*.36+u*(u*370-220-i%11*21)/unit);
     s.rotation=i+u*7;s.width=s.height=(10+i%6*3)/unit;s.alpha=Math.min(1,burst*3);
   }
   stage.render(w,h);
 }
 draw({});
 return {cheer(){items.filter(a=>a.box&&a.kind!=='gingerbread').forEach(play);},lightCast(...args){grade=lightCast(...args);},draw,route,herd,fauna,paintBlock:biscuit,paintHouse:cottage,road:'gpu',destroy:stage.destroy,
   dressFork(parts){parts.paths.setAttribute('opacity','0');parts.deco.setAttribute('display','none');}};
}

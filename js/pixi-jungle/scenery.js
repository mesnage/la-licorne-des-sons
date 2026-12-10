import {Geometry,Mesh,Shader} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import {light} from '../pixi-canopy/light.js';
import {flow} from './valley.js';

const vertex=`
in vec2 aPosition;out vec2 uv;out vec2 screen;uniform vec4 uRect;uniform vec2 uSize;
void main(){
 uv=aPosition;screen=(uRect.xy+aPosition*uRect.zw)/uSize;
 gl_Position=vec4(screen*vec2(2.,-2.)+vec2(-1,1),0,1);
}`;
const fragment=`
precision highp float;in vec2 uv,screen;out vec4 finalColor;
uniform sampler2D uArt;uniform vec4 uLayer;
${light}
${flow}
void main(){
 float kind=uLayer.x,t=uWeather.x;
 vec2 p=uv;
 if(kind==1.){
   float flex=1.-smoothstep(.24,.67,uv.y);
   p+=flex*vec2(.0038*sin(uv.y*9.+t*.88+uLayer.y),.0028*sin(uv.x*15.+t*.72));
 }
 if(kind==3.){
   p.x+=.010*sin(screen.y*147.+t*1.35)+.005*sin(screen.y*221.-t*1.72);
   p.y+=.004*sin(screen.y*172.-t*1.12);
 }
 vec4 tex=texture(uArt,clamp(p,.001,.999));float a=tex.a*uLayer.z;
 if(a<.006)discard;vec3 ink=tex.rgb/max(.001,tex.a);
 float mask=0.;
 if(kind==0.||kind==4.){
   mask=waterfallMask(ink)*smoothstep(.19,.34,uv.y);
   vec2 shift=vec2(.0025*sin(uv.y*23.-t*2.6),.012*sin(uv.y*43.-t*4.7));
   vec4 moving=texture(uArt,clamp(p+shift,.001,.999));
   ink=falling(ink,moving.rgb/max(.01,moving.a),uv,mask);
   float foam=smoothstep(.83,.96,uv.y)*mask;
   ink+=foam*.11*sin(uv.x*96.+t*3.);
 }
 vec3 c=canopyLight(ink,screen,shafts(screen));
 c+=mask*night()*vec3(.13,.21,.24);
 c=mix(c,mix(vec3(.74,.87,.79),vec3(.15,.26,.38),night()),uLayer.w);
 if(kind==3.){
   a*=smoothstep(.04,1.,uv.y)*(.63+.25*sin(screen.y*242.+t*1.5));
   c=mix(c,vec3(.21,.57,.53)*(1.-.56*night()),.42);
 }
 finalColor=vec4(c*a,a);
}`;

export function scenery(stage,size){
 const geom=new Geometry({attributes:{aPosition:{buffer:new Float32Array([0,0,1,0,1,1,0,1]),format:'float32x2'}},indexBuffer:new Uint16Array([0,1,2,0,2,3])});
 const shaders=[];
 function card(texture,kind,haze=0){
   const rect=new Float32Array(4),layer=new Float32Array([kind,0,1,haze]);
   const shader=Shader.from({gl:{vertex,fragment},resources:{uArt:texture.source,paint:{
     uRect:{value:rect,type:'vec4<f32>'},uLayer:{value:layer,type:'vec4<f32>'},uSize:{value:size,type:'vec2<f32>'},
     uCamera:{value:stage.camera,type:'vec4<f32>'},uWeather:{value:stage.weather,type:'vec4<f32>'}
   }}});
   const mesh=new Mesh({geometry:geom,shader});stage.add(mesh);shaders.push(shader);
   return (x,y,w,h,seed=0,alpha=1)=>{
     rect.set([x,y,w,h]);layer[1]=seed;layer[2]=alpha;
     mesh.visible=alpha>.003&&Math.max(x,x+w)>0&&Math.min(x,x+w)<size[0];
   };
 }
 return {card,destroy(){shaders.forEach(s=>s.destroy());geom.destroy();}};
}

// Every island has its own fixed parallax position. Its foot sits in the lake.
export function bankRow(scene,texture,{kind,depth,pitch,offset,height,water,haze}){
 const row=Array.from({length:7},()=>({reflection:scene.card(texture,3,haze),art:scene.card(texture,kind,haze)}));
 return ({scroll,unit,w,h,shore,focus})=>{
   const center=(scroll+w*unit*.5)*depth;
   const first=Math.floor((center-w*unit*.5-offset)/pitch)-1;
   row.forEach(({reflection,art},j)=>{
     const i=first+j,seed=Math.sin(i*12.29+.74),wx=i*pitch+offset+seed*pitch*.08;
     const x=w*.5+(wx-center)/unit,H=height*(1+seed*.17)/unit,W=H*texture.width/texture.height;
     const base=h*shore+(water+seed*11)/unit,dir=i%2?1:-1;
     const x0=x-dir*W*.5;
     reflection(x0,base+H*.23,dir*W,-H*.23,i,.42*(1-focus));
     art(x0,base-H,dir*W,H,i,1-focus*.65);
   });
 };
}

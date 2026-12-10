import {Geometry,Mesh,Shader} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import {createRoute} from '../meadow/route.js';
import {paintedGround} from '../pixi-worlds/route.js';
import {lighting} from './light.js';

const route=createRoute('clouds',paintedGround);
const vertex=`
in vec2 aPosition;in vec4 aSurface;
uniform vec2 uSize;uniform vec4 uCamera;
out vec4 surface;out vec2 screen;
void main(){
 screen=(aPosition-vec2(uCamera.x,uCamera.z))/(uSize*uCamera.y);
 surface=aSurface;
 gl_Position=vec4(screen*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`;
const fragment=`
precision highp float;
in vec4 surface;in vec2 screen;out vec4 finalColor;
${lighting}
float line(float dist,float width){return 1.-smoothstep(width-.60,width+.60,abs(dist));}
vec4 rail(float x,float y,float lengthX,float foot,float high,float bay){
 float xx=clamp(x,4.,lengthX-4.)-4.;
 float span=(lengthX-8.)/bay,part=fract(xx/span),post=abs(fract(xx/span+.5)-.5)*span;
 float endStop=step(3.,x)*step(x,lengthX-3.);
 float dip=4.*part*(1.-part);
 float cord=y-(foot-high+9.*dip),mid=y-(foot-.45*high+5.*dip);
 float rope=max(line(cord,2.1),line(mid,1.15))*endStop;
 float shaft=line(post,3.8)*smoothstep(foot-high-5.,foot-high-3.,y)*(1.-smoothstep(foot+1.,foot+3.,y));
 float gold=line(y-(foot-high+1.),1.8)*line(post,4.6);
 vec3 wood=mix(vec3(.39,.24,.25),vec3(.76,.49,.32),smoothstep(.0,3.5,post));
 vec3 fiber=mix(vec3(.54,.36,.28),vec3(.96,.77,.50),.45+.10*sin(x*.93)+.25*line(cord+1.,.6));
 return vec4(mix(mix(wood,fiber,rope),vec3(.92,.67,.40),gold),max(max(shaft,rope),gold));
}
void main(){
 float u=surface.x,y=surface.y,len=surface.z,id=surface.w,light=illumination(screen),a;
 vec3 ink;
 if(id<1.5){
   vec4 paint=tile(vec2(u,y),id);
   if(paint.a<.004)discard;
   ink=paint.rgb/max(.001,paint.a);a=paint.a;
 }else{
   float x=u*len,board=floor(x/17.),seed=hash(vec2(board,len));
   float nearEdge=32.+3.*seed,farEdge=-34.+2.*seed;
   float deck=smoothstep(farEdge-1.,farEdge+1.,y)*(1.-smoothstep(nearEdge+6.,nearEdge+8.,y));
   float plank=fract(x/17.+.012*sin(y*.084+seed));
   float grain=noise(vec2(x*.20,y*.032)+vec2(.79*sin(y*.061+seed*3.),0));
   ink=mix(vec3(.55,.32,.23),vec3(.91,.70,.46),.25+.41*grain+.27*seed);
   ink+=.020*sin(x*1.6+grain*5.)+.095*exp(-abs(plank-.09)*23.);
   ink*=.68+.32*smoothstep(.01,.12,plank);
   ink*=1.-.33*smoothstep(nearEdge-.5,nearEdge+1.,y);
   ink+=.10*line(y-nearEdge,.8);
   float peg=length(vec2((plank-.5)*17.,abs(y)-26.));
   ink=mix(ink,vec3(.31,.22,.21),1.-smoothstep(1.05,1.75,peg));
   vec4 back=rail(x,y,len,farEdge,26.,4.),front=rail(x,y,len,31.,17.,4.);
   vec3 base=mix(back.rgb,ink,deck);
   ink=mix(base,front.rgb,front.a);
   a=max(max(back.a,deck),front.a);
 }
 a*=1.-uWeather.w;
 if(a<.003)discard;
 vec3 lit=relight(ink,light);
 if(id>1.5){
   // Even after moonrise cedar retains a trace of its warm local colour.
   lit=mix(lit,ink*vec3(.74,.67,.77)+vec3(.035,.05,.11),.49*night());
 }
 finalColor=vec4(lit*a,a);
}`;

// Build strips once. Every column uses the exact route used by both walking rigs.
// The overhang of each painted island meets the first and last few planks.
export function crossings(stage,atlas,size){
 const positions=[],materials=[],indices=[];
 function strip(left,right,upper,lower,id){
   const steps=Math.ceil((right-left)/8),base=positions.length/2;
   for(let j=0;j<=steps;j++){
     const u=j/steps,x=left+(right-left)*u,y=route.y(x);
     positions.push(x,y+upper,x,y+lower);
     materials.push(u,id<2?0:upper,right-left,id,u,id<2?1:lower,right-left,id);
     if(j<steps){const k=base+2*j;indices.push(k,k+1,k+2,k+2,k+1,k+3);}
   }
 }
 for(const {center,half} of route.crossings)strip(center-half-14,center+half+14,-74,49,2);
 let start=-2200,index=0;
 function island(end){
   const pieces=Math.max(1,Math.ceil((end-start)/550));
   const span=(end-start)/pieces;
   for(let j=0;j<pieces;j++,index++){
     const left=start+j*span,right=left+span;
     const back=index%2?-94:-70;
     strip(left-86,right+86,back,back+204+(index%3)*9,index%2);
   }
 }
 for(const {center,half} of route.crossings){
   island(center-half);start=center+half;
 }
 island(22900);
 const geometry=new Geometry({attributes:{
   aPosition:{buffer:new Float32Array(positions),format:'float32x2'},
   aSurface:{buffer:new Float32Array(materials),format:'float32x4'}
 },indexBuffer:new Uint16Array(indices)});
 const shader=Shader.from({gl:{vertex,fragment},resources:{uPainting:atlas.source,frame:{
   uSize:{value:size,type:'vec2<f32>'},uCamera:{value:stage.camera,type:'vec4<f32>'},uWeather:{value:stage.weather,type:'vec4<f32>'}
 }}});
 stage.add(new Mesh({geometry,shader}));
 return ()=>{shader.destroy();geometry.destroy();};
}

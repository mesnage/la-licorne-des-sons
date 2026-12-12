import {Geometry,Mesh,Shader} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import {createRoute} from '../meadow/route.js';
import {paintedGround} from '../pixi-worlds/route.js';
import {light} from './light.js';

export const route=createRoute('forest',paintedGround);
export const trunkPitch=1290,trunkOrigin=-118;
const vertex=`
in vec2 aPosition;in vec2 aBark;in float aFork;out vec2 bark;out vec2 screen;out float fork;
uniform vec4 uCamera,uWeather;uniform vec2 uSize;
void main(){
 screen=(aPosition-vec2(uCamera.x,uCamera.z))/(uSize*uCamera.y);
 fork=aFork;bark=aBark;gl_Position=vec4(screen*vec2(2.,-2.)+vec2(-1,1),0,1);
}`;
const fragment=`
precision highp float;in vec2 bark;in vec2 screen;in float fork;out vec4 finalColor;
uniform sampler2D uBark;
${light}
void main(){
 float u=.18+.82*fract(bark.x/1100.);
 float v=bark.y,t=uWeather.x;
 // Only trailing moss moves. The weight-bearing surface stays rigid.
 u+=.0019*smoothstep(.60,1.,v)*sin(bark.x*.011+t*1.03);
 // Crossfade the two ends of the painting so knots keep their asymmetric grain.
 float seam=smoothstep(.82,1.,u);
 float column=fract((bark.x+118.)/1290.+.5)-.5;
 float collar=exp(-column*column*165.);
 float bend=collar*.038*sin(v*4.2)*smoothstep(.21,.41,v);
 vec2 sampleAt=vec2(clamp(u,.001,.999),clamp(v+bend,.001,.999));
 vec4 paint=texture(uBark,sampleAt);
 if(seam>0.)paint=mix(paint,texture(uBark,vec2(clamp(u-.82,.001,.999),sampleAt.y)),seam);
 float a=paint.a*(1.-uWeather.w);if(fork>=0.)a*=fork;if(a<.003)discard;
 vec3 ink=paint.rgb/max(paint.a,.001);
 float beam=shafts(screen);
 float dapples=noise(vec2(bark.x*.019+t*.16,bark.y*4.))*.72+.28*noise(vec2(bark.x*.051-t*.09,bark.y*9.));
 vec3 lit=canopyLight(ink,screen,beam)*(.82+.24*dapples);
 lit+=vec3(.10,.09,.031)*smoothstep(.45,.74,dapples)*(1.-night())*(1.-smoothstep(.25,.54,v));
 // The upwards-facing moss catches the same gaps that illuminate the insects.
 float moss=(1.-smoothstep(.29,.57,v))*(.36+.64*dapples);
 lit+=shaftColor()*beam*moss*(.14+.16*night());
 if(fork>=0.)lit*=vec3(.76,.80,.76);
 finalColor=vec4(lit*a,a);
}`;

// Subdivide at the game's road line. The moss is broad beneath both sets of
// hooves; the lower cross-section thickens where a limb meets its parent tree.
export function createBough(stage,texture,size){
 const rows=[0,.222,.298,.66,1],columns=264,strip=columns*rows.length;
 const xy=new Float32Array(strip*4),uv=new Float32Array(xy.length),fork=new Float32Array(strip*2),index=[];
 for(const start of [0,strip]){
   for(let i=0;i<columns-1;i++)for(let j=0;j<rows.length-1;j++){
     const k=start+i*rows.length+j,p=k+rows.length;index.push(k,p,k+1,k+1,p,p+1);
   }
 }
 const geometry=new Geometry({attributes:{aPosition:{buffer:xy,format:'float32x2'},aBark:{buffer:uv,format:'float32x2'},aFork:{buffer:fork,format:'float32'}},indexBuffer:new Uint16Array(index)});
 const shader=Shader.from({gl:{vertex,fragment},resources:{uBark:texture.source,frame:{
   uCamera:{value:stage.camera,type:'vec4<f32>'},uWeather:{value:stage.weather,type:'vec4<f32>'},uSize:{value:size,type:'vec2<f32>'}
 }}});
 stage.add(new Mesh({geometry,shader}));
 let lastStart=NaN,lastStep=0;
 return {draw(scroll,span){
   const step=Math.max(8,Math.ceil(span/(columns-3))),start=(Math.floor(scroll/step)-1)*step;
   if(start===lastStart&&step===lastStep)return;
   lastStart=start;lastStep=step;
   for(let i=0;i<columns;i++){
     const x=start+i*step,ground=route.y(x);
     const phase=(x-trunkOrigin)/trunkPitch;
     const root=Math.pow(.5+.5*Math.cos(phase*Math.PI*2),3.);
     const depth=145+78*root+14*Math.sin(x*.0063);
     const offsets=[-58,0,29,depth*.62,depth];
     const tree=Math.round(phase),base=tree*trunkPitch+trunkOrigin,dx=x-base;
     const reach=375+54*Math.sin(tree*2.7+Math.sign(dx)),u=Math.min(1,Math.abs(dx)/reach);
     // A second limb leaves the trunk below the trail, then grows into the underside of the walking bough.
     const startY=route.y(base)+232,joinY=route.y(base+Math.sign(dx)*reach)+36;
     const top=startY+(joinY-startY)*u+Math.sin(Math.PI*u)*(28+16*Math.cos(tree));
     const girth=98-56*u,coverage=Math.min(1,Math.abs(dx)/66,Math.max(0,(1-u)*7));
     rows.forEach((v,j)=>{
       const lower=i*rows.length+j,upper=strip+lower;
       xy[2*lower]=x;xy[2*lower+1]=top+v*girth;
       uv[2*lower]=tree*401-Math.abs(dx)*1.57;uv[2*lower+1]=v;fork[lower]=coverage;
       xy[2*upper]=x;xy[2*upper+1]=ground+offsets[j];
       uv[2*upper]=x;uv[2*upper+1]=v;fork[upper]=-1;
     });
   }
   geometry.getBuffer('aPosition').update();geometry.getBuffer('aBark').update();geometry.getBuffer('aFork').update();
 },destroy(){geometry.destroy();shader.destroy();}};
}

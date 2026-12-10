import {Geometry,Mesh,Shader} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import {createRoute} from '../meadow/route.js';
import {paintedGround} from '../pixi-worlds/route.js';
import {light} from './light.js';

export const route=createRoute('forest',paintedGround);
export const trunkPitch=1290,trunkOrigin=-118;
const vertex=`
in vec2 aPosition;in vec2 aBark;out vec2 bark;out vec2 screen;
uniform vec4 uCamera,uWeather;uniform vec2 uSize;
void main(){
 screen=(aPosition-vec2(uCamera.x,uCamera.z))/(uSize*uCamera.y);
 bark=aBark;gl_Position=vec4(screen*vec2(2.,-2.)+vec2(-1,1),0,1);
}`;
const fragment=`
precision highp float;in vec2 bark;in vec2 screen;out vec4 finalColor;
uniform sampler2D uBark;
${light}
void main(){
 float u=fract(bark.x/1100.);
 float v=bark.y,t=uWeather.x;
 // Only trailing moss moves. The weight-bearing surface stays rigid.
 u+=.0019*smoothstep(.60,1.,v)*sin(bark.x*.011+t*1.03);
 vec4 paint=texture(uBark,vec2(fract(u),clamp(v,.001,.999)));
 float a=paint.a*(1.-uWeather.w);if(a<.003)discard;
 vec3 ink=paint.rgb/max(paint.a,.001);
 float beam=shafts(screen);
 float dapples=noise(vec2(bark.x*.019+t*.16,bark.y*4.))*.72+.28*noise(vec2(bark.x*.051-t*.09,bark.y*9.));
 vec3 lit=canopyLight(ink,screen,beam)*(.82+.24*dapples);
 lit+=vec3(.10,.09,.031)*smoothstep(.45,.74,dapples)*(1.-night())*(1.-smoothstep(.25,.54,v));
 // The upwards-facing moss catches the same gaps that illuminate the insects.
 float moss=(1.-smoothstep(.29,.57,v))*(.36+.64*dapples);
 lit+=shaftColor()*beam*moss*(.14+.16*night());
 finalColor=vec4(lit*a,a);
}`;

// Subdivide at the game's road line. The moss is broad beneath both sets of
// hooves; the lower cross-section thickens where a limb meets its parent tree.
export function createBough(stage,texture,size){
 const rows=[0,.222,.298,.66,1],columns=264,xy=new Float32Array(columns*rows.length*2),uv=new Float32Array(xy.length),index=[];
 for(let i=0;i<columns-1;i++)for(let j=0;j<rows.length-1;j++){
   const k=i*rows.length+j,p=k+rows.length;index.push(k,p,k+1,k+1,p,p+1);
 }
 const geometry=new Geometry({attributes:{aPosition:{buffer:xy,format:'float32x2'},aBark:{buffer:uv,format:'float32x2'}},indexBuffer:new Uint16Array(index)});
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
     rows.forEach((v,j)=>{const k=(i*rows.length+j)*2;xy[k]=x;xy[k+1]=ground+offsets[j];uv[k]=x;uv[k+1]=v;});
   }
   geometry.getBuffer('aPosition').update();geometry.getBuffer('aBark').update();
 },destroy(){geometry.destroy();shader.destroy();}};
}

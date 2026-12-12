import { Geometry, Mesh, Shader } from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import { createRoute } from '../meadow/route.js';
import { paintedGround, paintedRoadWidth } from '../pixi-worlds/route.js';

export const kingdomRoute=createRoute('fairy',paintedGround);
const step=8;
const vertex=`
in vec2 aPosition;in vec2 aTrail;out vec2 vTrail;out float vCrossing;in float aCrossing;
uniform vec4 uView;
void main(){
 vec2 q=(aPosition-uView.xy)/uView.zw;
 gl_Position=vec4(q*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);vTrail=aTrail;vCrossing=aCrossing;
}`;
const fragment=`
precision highp float;
in vec2 vTrail;in float vCrossing;out vec4 finalColor;uniform vec4 uHour;
float hash(vec2 p){return fract(sin(dot(p,vec2(31.13,71.79)))*4375.13);}
void main(){
 float x=vTrail.x,y=vTrail.y,edge=abs(y);
 float rag=.035*sin(x*.071)+.023*sin(x*.23)+.017*sin(x*.51);
 float coverage=1.-smoothstep(.76+rag,1.+rag,edge);
 float sand=hash(floor(vec2(x*.72,y*37.)));
 vec3 stone=mix(vec3(.74,.60,.49),vec3(.92,.81,.65),.23+.46*(1.-edge)+.24*sand);
 // Flat oval stepping stones lie in small groups along the sandy lane.
 vec2 grid=vec2(x/43.+.18*sin(y*5.),y*3.);
 vec2 cell=floor(grid);float seed=hash(cell);
 vec2 d=fract(grid)-vec2(.36+.25*seed,.50);
 float pebble=1.-smoothstep(.65,.94,length(d*vec2(3.2+seed,4.6)));
 stone=mix(stone,mix(vec3(.76,.68,.63),vec3(.93,.85,.77),seed),pebble*.66);
 float grass=smoothstep(.57,.98,edge+rag+(.5-sand)*.16);
 stone=mix(stone,vec3(.61,.67,.40),grass*.75);
 // Limestone capstones mark the raised part of each stream crossing.
 float line=abs(fract(x/39.+.045*sin(y*4.))-.5);
 vec3 slab=mix(vec3(.86,.78,.70),vec3(.69,.62,.56),smoothstep(.46,.49,line)*.79);
 slab+=.033*(sand-.5)+.095*exp(-abs(edge-.78)*63.);
 // A double gilded edge and inset opals follow the curved bridge.
 float rim=1.-smoothstep(.012,.049,abs(edge-.71));
 float opal=abs(fract(x/39.)-.5)*2.+abs(edge-.7)*7.;
 slab+=.045*cos(vec3(0.,2.,4.)+x*.047+y*2.);
 slab=mix(slab,vec3(.84,.59,.28),rim*.86);
 slab=mix(slab,vec3(1.,.91,.59),1.-smoothstep(.39,.50,opal));
 slab=mix(slab,vec3(.36,.79,.80),1.-smoothstep(.21,.32,opal));
 stone=mix(stone,slab,vCrossing*.97);
 stone*=uHour.rgb;float a=coverage*uHour.a;
 finalColor=vec4(stone*a,a);
}`;

export function createTrail(stage,route=kingdomRoute,material=fragment){
 const count=272,positions=new Float32Array(count*4),uv=new Float32Array(count*4),crossing=new Float32Array(count*2),indices=[];
 for(let i=0;i<count-1;i++){const j=i*2;indices.push(j,j+1,j+2,j+2,j+1,j+3);}
 const geom=new Geometry({attributes:{aPosition:{buffer:positions,format:'float32x2'},aTrail:{buffer:uv,format:'float32x2'},aCrossing:{buffer:crossing,format:'float32'}},indexBuffer:new Uint16Array(indices)});
 const view=new Float32Array(4),hour=new Float32Array(4);
 const shader=Shader.from({gl:{vertex,fragment:material},resources:{trail:{uView:{value:view,type:'vec4<f32>'},uHour:{value:hour,type:'vec4<f32>'}}}});
 const mesh=new Mesh({geometry:geom,shader});stage.add(mesh);
 let last=NaN,lastStride=0;
 return {draw(scroll,top,unit,w,h,rgb,focus){
   const stride=Math.max(step,Math.ceil(w*unit/(count-3)));
   const start=(Math.floor(scroll/stride)-1)*stride;
   if(start!==last||stride!==lastStride){
     last=start;lastStride=stride;
     for(let i=0;i<count;i++){
       const x=start+i*stride,y=route.y(x),width=paintedRoadWidth(x)*.84;
       const bridge=route.at(x);
       const material=bridge?Math.max(0,Math.min(1,(bridge.half-Math.abs(x-bridge.center))/28)):0;
       crossing[i*2]=crossing[i*2+1]=material;
       positions.set([x,y-width,x,y+width],i*4);uv.set([x,-1,x,1],i*4);
     }
     geom.getBuffer('aPosition').update();geom.getBuffer('aTrail').update();geom.getBuffer('aCrossing').update();
   }
   view.set([scroll,top,w*unit,h*unit]);hour.set([...rgb,1-focus]);mesh.visible=focus<.999;
 },destroy(){shader.destroy();geom.destroy();}};
}

import {Container,Geometry,Mesh,Shader} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import {light} from './light.js';
import {route,trunkPitch,trunkOrigin} from './bough.js';

const vertex=`
in vec2 aPosition;out vec2 uv;out vec2 screen;
uniform vec2 uSize;uniform vec4 uRect;
void main(){
 uv=aPosition;screen=(uRect.xy+aPosition*uRect.zw)/uSize;
 gl_Position=vec4(screen*vec2(2.,-2.)+vec2(-1,1),0,1);
}`;
const fragment=`
precision highp float;in vec2 uv;in vec2 screen;out vec4 finalColor;
uniform sampler2D uArt;uniform vec4 uLayer;
${light}
void main(){
 vec2 sampleUV=uv;float t=uWeather.x,kind=uLayer.x,haze=uLayer.y;
 // Leaf clusters move around their attachment points; trunk and masonry are rigid.
 if(kind==1.){
   // Fade the breeze out before the upper branches reach the trunk.
   float leaves=(1.-smoothstep(.19,.48,uv.y))*smoothstep(.13,.34,abs(uv.x-.48)+.17*(1.-uv.y));
   float wind=sin(uv.y*9.+t*.73+uLayer.z)+.38*sin(uv.x*13.+t*.43);
   vec3 pigment=texture(uArt,uv).rgb;
   leaves*=smoothstep(-.01,.12,pigment.g-pigment.r+.045);
   sampleUV+=leaves*vec2(.0038*wind,.0018*sin(uv.x*15.+t*.67+uLayer.z));
 }else if(kind==6.){
   float tip=1.-smoothstep(.42,.91,uv.y);
   sampleUV.x+=tip*tip*.009*sin(t*.71+uLayer.z+uv.y);
 }else if(kind==2.){
   float tip=smoothstep(.04,.94,uv.y);
   sampleUV.x+=tip*tip*(.0048*sin(t*.71+uLayer.z)+.0018*sin(t*1.16+uv.y*3.));
 }else if(kind==3.||kind==5.){
   float depth=kind==3.?.255:.148;
   float x=((screen.x-.5)*uSize.x*uCamera.y+(uCamera.x+.5*uSize.x*uCamera.y)*depth)/1680.;
   sampleUV.x=1.-abs(mod(x+(kind==3.?.54:1.13),2.)-1.);
   if(kind==5.){
     // The wooded buttress rises under the citadel and follows it around the far side of the valley.
     float across=(screen.x-uLayer.z)*uSize.x*uCamera.y/420.;
     sampleUV.y=(uv.y-.30*(1.-exp(-across*across)))*1.25;
     sampleUV.y=clamp(sampleUV.y,-.01,.998);
   }
 }
 if(any(lessThan(sampleUV,vec2(0)))||any(greaterThan(sampleUV,vec2(1))))discard;
 vec4 paint=texture(uArt,sampleUV);float a=paint.a*uLayer.w;if(a<.003)discard;
 vec3 ink=paint.rgb/max(.001,paint.a);
 float beam=shafts(screen);
 vec3 c=canopyLight(ink,screen,beam);
 float vapor=noise(vec2(screen.x*5.+t*.067,screen.y*17.));
 float footing=kind<.5?smoothstep(.63,.91,uv.y):0.;
 vec3 air=mix(vec3(.64,.81,.76),vec3(.18,.31,.40),night());
 c=mix(c,air,haze*(.65+.35*vapor)+footing*.21);
 if(kind<.5)a*=1.-smoothstep(.74,.97,uv.y);
 if(kind==2.)a*=smoothstep(.005,.15,uv.y)*smoothstep(0.,.09,uv.x)*(1.-smoothstep(.89,1.,uv.x));
 finalColor=vec4(c*a,a);
}`;

export function scenery(stage,size){
 const geom=new Geometry({attributes:{aPosition:{buffer:new Float32Array([0,0,1,0,1,1,0,1]),format:'float32x2'}},indexBuffer:new Uint16Array([0,1,2,0,2,3])});
 const shaders=[];
 function painting(texture,kind,haze,row){
   const rect=new Float32Array(4),layer=new Float32Array([kind,haze,0,1]);
   const shader=Shader.from({gl:{vertex,fragment},resources:{uArt:texture.source,paint:{
     uRect:{value:rect,type:'vec4<f32>'},uLayer:{value:layer,type:'vec4<f32>'},uSize:{value:size,type:'vec2<f32>'},
     uCamera:{value:stage.camera,type:'vec4<f32>'},uWeather:{value:stage.weather,type:'vec4<f32>'}
   }}});
   const mesh=new Mesh({geometry:geom,shader});if(row)row.addChild(mesh);else stage.add(mesh);shaders.push(shader);
   return (x,y,width,height,seed,alpha=1)=>{
     rect.set([x,y,width,height]);layer[2]=seed;layer[3]=alpha;
     mesh.visible=alpha>.003&&Math.max(x,x+width)>0&&Math.min(x,x+width)<size[0];
   };
 }
 return {painting,row(){const group=new Container();stage.add(group);return group;},destroy(){for(const shader of shaders)shader.destroy();geom.destroy();}};
}

// World-space rows. Each tree keeps its place on the slope, including when
// the camera turns back; the walkable limbs share the parents' full camera speed.
export function trees(scene,textures,near){
 const pitch=near?trunkPitch:580,depth=near?1:.44;
 // Reserve the draw order now. Adding trees on resize must never put
 // a distant crown in front of the walkable branch.
 const row=scene.row(),items=[];
 return ({scroll,unit,top,w,h,focus})=>{
   const center=(scroll+w*unit*.5)*depth;
   // Cover both edges on wide screens before recycling an offscreen tree.
   const count=Math.ceil(w*unit/pitch)+5;
   while(items.length<count)items.push(textures.map(tex=>scene.painting(tex,1,near?.035:.28,row)));
   const first=Math.floor((center-w*unit*.5)/pitch)-2;
   for(const [i,pair] of items.entries()){
     const cell=first+i,which=((cell%2)+2)%2,seed=Math.sin(cell*13.47)*.5+.5;
     const wx=cell*pitch+(near?trunkOrigin:seed*108),x=w*.5+(wx-center)/unit;
     const height=near?(1180+110*seed)/unit:(.54+.14*seed)*h;
     const width=height*(near?.99:1.39),bottom=near?(route.y(wx)-top)/unit+height*.37:h*(1.145+.085*seed);
     for(const [j,place] of pair.entries()){
       place(x-width*(near&&which===1?.423:.5),bottom-height,width,height,cell,which===j?(1-focus*(near?.93:.38)):0);
     }
   }
 };
}

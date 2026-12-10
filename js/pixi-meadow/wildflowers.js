import {Geometry,Mesh,Shader} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';

const vertex=`
in vec2 aUV;in float aSlot;
uniform vec2 uSize;uniform vec4 uCamera,uWeather,uRow;
out vec2 atlasUV;out float screenX;out float litEdge;
float rand(float x){return fract(sin(mod(x,10007.)*12.9898)*4375.5);}
void main(){
 float unit=uCamera.y,viewWidth=uSize.x*unit;
 float center=(uCamera.x+viewWidth*.5)*uRow.x,span=uRow.y;
 float pitch=max(span,viewWidth/36.);
 float cell=floor((center-.5*viewWidth)/pitch)+aSlot-2.;
 float seed=rand(cell+uRow.x*11.);
 float wx=(cell+.18+.56*seed)*pitch;
 float x=(wx-center)/unit+uSize.x*.5;
 float height=uRow.w*(.76+.45*rand(cell+4.3))/unit;
 float base=uRow.z*uSize.y+(.5-seed)*.065*uSize.y;
 if(uRow.z<0.){
   base=(488.+32.*sin((wx-320.)/245.)+10.*sin(wx/470.+1.3)-uCamera.z-50.-12.*seed)/unit;
 }
 float tip=1.-aUV.y,t=uWeather.x;
 float gust=.064*sin(wx*.008-t*1.35)+.037*sin(wx*.017+t*1.73)+.028*sin(t*.71+seed*6.);
 // The roots stay put. Displacement accumulates towards each flower head.
 x+=((aUV.x-.5)*(.85+.27*seed)+gust*tip*tip)*height;
 float y=base-tip*height+height*.016*tip*abs(gust)*7.;
 vec2 q=vec2(x,y)/uSize;screenX=q.x;litEdge=tip;
 gl_Position=vec4(q*vec2(2.,-2.)+vec2(-1,1),0,1);
 float species=floor(rand(cell+uRow.x*83.)*4.);
 vec2 uv=vec2(seed>.5?1.-aUV.x:aUV.x,aUV.y);
 atlasUV=(vec2(mod(species,2.),floor(species*.5))+clamp(uv,.002,.998))*.5;
}`;
const fragment=`
precision highp float;in vec2 atlasUV;in float screenX;in float litEdge;
uniform sampler2D uPetals;uniform vec4 uWeather;
out vec4 finalColor;
void main(){
 vec4 paint=texture(uPetals,atlasUV);
 float root=mod(atlasUV.y*2.,1.);
 float a=paint.a*(1.-uWeather.w)*(1.-smoothstep(.90,1.,root));
 if(a<.003)discard;
 float d=uWeather.y,n=smoothstep(.745,.947,d);
 float sunset=smoothstep(.46,.725,d)*(1.-smoothstep(.755,.925,d));
 vec3 tint=mix(mix(vec3(1.,.99,.94),vec3(1.,.68,.51),sunset),vec3(.34,.48,.64),n);
 float sweep=.5+.5*sin(screenX*13.+uWeather.x*.39);
 vec3 col=paint.rgb/max(.001,paint.a);
 col=col*tint+litEdge*litEdge*col*(vec3(.14,.08,.018)*(1.-n)+vec3(.015,.095,.075)*n)*sweep;
 finalColor=vec4(col*a,a);
}`;

export function flowerRows(stage,texture,size){
 const slices=8,positions=[],slots=[],indices=[];
 for(let i=0;i<42;i++){
   const first=positions.length/2;
   for(let j=0;j<=slices;j++){
     positions.push(0,j/slices,1,j/slices);slots.push(i,i);
     if(j<slices){const k=first+j*2;indices.push(k,k+1,k+2,k+2,k+1,k+3);}
   }
 }
 const geometry=new Geometry({attributes:{aUV:{buffer:new Float32Array(positions),format:'float32x2'},aSlot:{buffer:new Float32Array(slots),format:'float32'}},indexBuffer:new Uint16Array(indices)});
 const shaders=[];
 texture.source.autoGenerateMipmaps=true;
 texture.source.style.mipmapFilter='linear';
 return {add(depth,pitch,baseline,height){
   const shader=Shader.from({gl:{vertex,fragment},resources:{uPetals:texture.source,flowers:{
     uSize:{value:size,type:'vec2<f32>'},uCamera:{value:stage.camera,type:'vec4<f32>'},
     uWeather:{value:stage.weather,type:'vec4<f32>'},uRow:{value:new Float32Array([depth,pitch,baseline,height]),type:'vec4<f32>'}
   }}});
   shaders.push(shader);stage.add(new Mesh({geometry,shader}));
 },destroy(){shaders.forEach(shader=>shader.destroy());geometry.destroy();}};
}

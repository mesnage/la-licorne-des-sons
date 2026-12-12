import {Geometry,Mesh,Shader} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';

const vertex=`
in vec2 aUV;in vec4 aPlant;
uniform vec2 uSize;uniform vec4 uCamera,uWeather,uRow;
out vec2 atlasUV;out float windLight;out float litEdge;
void main(){
 float unit=uCamera.y,viewWidth=uSize.x*unit;
 float center=(uCamera.x+viewWidth*.5)*uRow.x;
 float wx=aPlant.x,seed=aPlant.z,height=uRow.w*(.76+.45*seed)/unit;
 float x=(wx-center)/unit+uSize.x*.5;
 float base=uRow.z==0.?uSize.y*(1.027+(.5-seed)*.065):(aPlant.y-uCamera.z)/unit;
 float tip=1.-aUV.y,t=uWeather.x;
 float gust=.064*sin(wx*.008-t*1.35)+.037*sin(wx*.017+t*1.73)+.028*sin(t*.71+seed*6.);
 // The roots stay put. Displacement accumulates towards each flower head.
 x+=((aUV.x-.5)*(.85+.27*seed)+gust*tip*tip)*height;
 float y=base-tip*height+height*.016*tip*abs(gust)*7.;
 vec2 q=vec2(x,y)/uSize;windLight=.5+.5*sin(wx*.010-t*1.14+base*unit*.022+uCamera.z*.022);litEdge=tip;
 gl_Position=vec4(q*vec2(2.,-2.)+vec2(-1,1),0,1);
 float species=aPlant.w;
 vec2 uv=vec2(seed>.5?1.-aUV.x:aUV.x,aUV.y);
 atlasUV=(vec2(mod(species,2.),floor(species*.5))+clamp(uv,.002,.998))*.5;
}`;
const fragment=`
precision highp float;in vec2 atlasUV;in float windLight;in float litEdge;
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
 float sweep=windLight;
 vec3 col=paint.rgb/max(.001,paint.a);
 col=col*tint+litEdge*litEdge*col*(vec3(.14,.08,.018)*(1.-n)+vec3(.015,.095,.075)*n)*sweep;
 finalColor=vec4(col*a,a);
}`;

const fraction=x=>x-Math.floor(x);
const seedFor=x=>fraction(Math.sin(x*12.9898)*4375.5453);

export function flowerRows(stage,texture,size,route){
 const slices=8,capacity=42,positions=[],indices=[];
 for(let i=0;i<capacity;i++){
   const first=positions.length/2;
   for(let j=0;j<=slices;j++){
     positions.push(0,j/slices,1,j/slices);
     if(j<slices){const k=first+j*2;indices.push(k,k+1,k+2,k+2,k+1,k+3);}
   }
 }
 const rows=[];
 texture.source.autoGenerateMipmaps=true;
 texture.source.style.mipmapFilter='linear';
 return {add(depth,pitch,offset,height){
   const plants=new Float32Array(positions.length*2);
   const geometry=new Geometry({attributes:{aUV:{buffer:new Float32Array(positions),format:'float32x2'},aPlant:{buffer:plants,format:'float32x4'}},indexBuffer:new Uint16Array(indices)});
   const shader=Shader.from({gl:{vertex,fragment},resources:{uPetals:texture.source,flowers:{
     uSize:{value:size,type:'vec2<f32>'},uCamera:{value:stage.camera,type:'vec4<f32>'},
     uWeather:{value:stage.weather,type:'vec4<f32>'},uRow:{value:new Float32Array([depth,pitch,offset,height]),type:'vec4<f32>'}
   }}});
   rows.push({geometry,shader,plants,depth,pitch,offset,first:NaN,stride:0});
   stage.add(new Mesh({geometry,shader}));
 },draw(scroll,viewWidth){
   for(const row of rows){
     const center=(scroll+viewWidth*.5)*row.depth;
     const stride=row.pitch*Math.max(1,Math.ceil(viewWidth/(row.pitch*(capacity-4))));
     const first=Math.floor((center-viewWidth*.5)/stride)-2;
     if(first===row.first&&stride===row.stride)continue;
     row.first=first;row.stride=stride;
     for(let i=0;i<capacity;i++){
       const cell=first+i,seed=seedFor(cell+row.pitch),x=(cell+.18+.56*seed)*stride;
       const root=route.y(x)+row.offset-12*seed,species=Math.floor(seedFor(cell*1.13+row.pitch)*4);
       for(let j=0;j<2*(slices+1);j++){
         const k=(i*2*(slices+1)+j)*4;
         row.plants[k]=x;row.plants[k+1]=root;row.plants[k+2]=seed;row.plants[k+3]=species;
       }
     }
     row.geometry.getBuffer('aPlant').update();
   }
 },destroy(){for(const row of rows){row.shader.destroy();row.geometry.destroy();}}};
}

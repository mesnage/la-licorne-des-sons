import {Geometry,Mesh,Shader} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import {light} from './light.js';

const airVertex=`
in vec2 aPosition;
out vec2 screen;
void main(){
 screen=aPosition;
 gl_Position=vec4(screen*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`;

const airFragment=`
precision highp float;
in vec2 screen;
out vec4 finalColor;
${light}
void main(){
 float cam=uCamera.x/(uCamera.y*uSize.y);
 vec2 p=vec2((screen.x-.5)*uSize.x/uSize.y+cam*.36,screen.y);
 float vapor=noise(p*vec2(4.,8.)+vec2(-uWeather.x*.029,uWeather.x*.011));
 float falloff=smoothstep(-.10,.18,screen.y)*(1.-smoothstep(.59,.98,screen.y));
 float a=shafts(screen)*falloff*(.115+.125*vapor);
 finalColor=vec4(shaftColor()*a,a);
}`;

const insectVertex=`
precision highp float;
in vec2 aPosition;
in vec2 aInsect;
out vec2 wing;
out float gleam;
out float phase;
${light}
void main(){
 float group=aInsect.x, seed=aInsect.y, t=uWeather.x;
 float aspect=uSize.x/uSize.y;
 // The swarms gather under canopy openings. The loops travel far enough
 // sideways to carry the wings in and out of the lit air.
 float cam=.36*uCamera.x/(uCamera.y*uSize.y);
 float cell=floor((cam+.29)/gapPitch+.5)+group-4.;
 float baseY=.37+.20*fract(cell*.754+.22);
 float cy=baseY+.052*sin(t*.31+cell*1.83);
 float cx=aspect*.5+cell*gapPitch-.29+gapOffset(cell)-cam+baseY*beamSlope()
          +.056*sin(t*.27+cell*2.7)+.018*cos(t*.54+cell);
 float theta=t*(.64+.47*fract(seed*11.))+seed*41.+cell*1.37;
 vec2 orbit=vec2(.082*cos(theta)+.027*sin(theta*2.39+seed*9.),
                  .039*sin(theta*1.27)+.013*sin(theta*3.13+seed));
 vec2 center=vec2((cx+orbit.x)/aspect,cy+orbit.y);
 float beam=shafts(center);
 phase=t*(5.+2.*seed)+seed*52.;
 float edge=smoothstep(-.02,.04,center.x)*(1.-smoothstep(.96,1.02,center.x));
 gleam=(.020+.92*smoothstep(.03,.85,beam))*(.64+.36*seed)*edge*(1.-uWeather.w);
 float radius=(3.+1.9*seed)*clamp(uSize.y/600.,.81,1.15);
 wing=aPosition;
 vec2 screen=center+aPosition*radius/uSize;
 gl_Position=vec4(screen*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`;

const insectFragment=`
precision highp float;
in vec2 wing;
in float gleam,phase;
out vec4 finalColor;
${light}
void main(){
 float rr=dot(wing,wing);
 float halo=exp(-rr*5.)*.095;
 float glint=.78+.22*sin(phase);
 float core=exp(-dot(wing*vec2(3.9,5.5),wing*vec2(3.9,5.5)));
 vec2 lobes=vec2(abs(wing.x)-.21,wing.y+.13+.03*sin(phase));
 float wings=exp(-dot(lobes*vec2(6.,9.),lobes*vec2(6.,9.)))*.32;
 float a=min(1.,halo+glint*(core+wings))*gleam*(1.-smoothstep(.6,1.,rr));
 vec3 pearl=mix(shaftColor(),vec3(1.,.98,.90),.43);
 finalColor=vec4(pearl*a,a);
}`;

// Both meshes sit in the air behind the walkable bough and the nearest vines.
export function canopyAir(stage,size,reduced){
 const resources=()=>({frame:{
   uSize:{value:size,type:'vec2<f32>'},uCamera:{value:stage.camera,type:'vec4<f32>'},
   uWeather:{value:stage.weather,type:'vec4<f32>'}
 }});
 const quad=[0,0,1,0,1,1,0,1],triangles=[0,1,2,0,2,3];
 const airGeometry=new Geometry({attributes:{aPosition:{buffer:new Float32Array(quad),format:'float32x2'}},
   indexBuffer:new Uint16Array(triangles)});
 const airShader=Shader.from({gl:{vertex:airVertex,fragment:airFragment},resources:resources()});
 stage.add(new Mesh({geometry:airGeometry,shader:airShader}));

 const offsets=[],insects=[],indices=[],perSwarm=reduced?9:17;
 for(let group=0;group<9;group++)for(let i=0;i<perSwarm;i++){
   const index=offsets.length/2,seed=((i+.5)*.618034)%1;
   for(let j=0;j<4;j++)insects.push(group,seed);
   offsets.push(-1,-1,1,-1,1,1,-1,1);
   indices.push(...triangles.map(k=>k+index));
 }
 const insectsGeometry=new Geometry({attributes:{
   aPosition:{buffer:new Float32Array(offsets),format:'float32x2'},
   aInsect:{buffer:new Float32Array(insects),format:'float32x2'}
 },indexBuffer:new Uint16Array(indices)});
 const insectsShader=Shader.from({gl:{vertex:insectVertex,fragment:insectFragment},resources:resources()});
 stage.add(new Mesh({geometry:insectsGeometry,shader:insectsShader}));
 return {destroy(){airGeometry.destroy();airShader.destroy();insectsGeometry.destroy();insectsShader.destroy();}};
}

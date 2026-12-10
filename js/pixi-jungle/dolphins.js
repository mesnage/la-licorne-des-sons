import {Geometry,Mesh,Shader} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';

const vertex=`
in vec2 aPosition;out vec2 uv;out float waterDepth;
uniform vec2 uSize;uniform vec4 uBody,uPose;
void main(){
 uv=aPosition;
 vec2 p=(uv-.5)*uBody.zw;
 // Stroke from the tail stock. The head retains its painted shape.
 p.y+=pow(1.-uv.x,2.)*uBody.w*.30*sin(uPose.w+uv.x*3.3);
 float c=cos(uPose.x),s=sin(uPose.x);
 vec2 pt=vec2((p.x*c-p.y*s)*uPose.y,p.x*s+p.y*c)+uBody.xy;
 waterDepth=pt.y-uPose.z;
 gl_Position=vec4((pt/uSize)*vec2(2.,-2.)+vec2(-1,1),0,1);
}`;
const fragment=`
precision highp float;in vec2 uv;in float waterDepth;out vec4 finalColor;
uniform sampler2D uArt;uniform vec4 uLight;
void main(){
 vec4 paint=texture(uArt,uv);
 float a=paint.a*uLight.a*(1.-smoothstep(-.6,.9,waterDepth));
 if(a<.003)discard;
 vec3 ink=paint.rgb/max(.001,paint.a);
 ink=mix(ink,vec3(.69,.90,.86),smoothstep(-4.,0.,waterDepth)*.38);
 finalColor=vec4(ink*uLight.rgb*a,a);
}`;

export function dolphinPods(stage,texture,size,reduced,near=false){
 const vertices=[],indices=[];
 for(let j=0;j<=1;j++)for(let i=0;i<=16;i++)vertices.push(i/16,j);
 for(let i=0;i<16;i++)indices.push(i,i+1,i+17,i+1,i+18,i+17);
 const geom=new Geometry({attributes:{aPosition:{buffer:new Float32Array(vertices),format:'float32x2'}},indexBuffer:new Uint16Array(indices)});
 const rings=stage.brush(180,46,c=>{
   c.lineWidth=2;c.strokeStyle='#d5fff2d6';
   for(const [rx,ry,a,b] of [[81,16,.20,2.77],[70,13,3.54,5.88],[43,8,-.4,1.96],[33,6,2.5,4.7]]){
     c.beginPath();c.ellipse(90,23,rx,ry,0,a,b);c.stroke();
   }
 });
 const spray=stage.brush(106,74,c=>{
   for(let i=0;i<27;i++){
     const v=(i+.5)/27,x=(v-.5)*94,y=66-(.19+.81*Math.abs(v-.5)*2)*(20+(i*31)%49);
     c.beginPath();c.ellipse(53+x,y,1.15+(i%3)*.65,2.4+i%4,(v-.5)*1.6,0,Math.PI*2);c.fillStyle=i%4?'#e1fff0ce':'#a8e4de';c.fill();
   }
 });
 const pods=Array.from({length:6},()=>Array.from({length:near?1:2},()=>{
   const body=new Float32Array(4),pose=new Float32Array(4),light=new Float32Array(4);
   const shader=Shader.from({gl:{vertex,fragment},resources:{uArt:texture.source,dolphin:{
     uBody:{value:body,type:'vec4<f32>'},uPose:{value:pose,type:'vec4<f32>'},uSize:{value:size,type:'vec2<f32>'},uLight:{value:light,type:'vec4<f32>'}
   }}});
   const mesh=new Mesh({geometry:geom,shader});stage.add(mesh);
   return {mesh,shader,body,pose,light,wakes:[0,1].map(()=>({rim:stage.sprite(rings,.5,.5),drops:stage.sprite(spray,.5,1)}))};
 }));
 let boxes=[];
 function draw({w,h,unit,scroll,shore,time,focus,night,flash}){
   boxes=[];
   const pitch=near?780:558,depth=near?.78:.46,center=(scroll+w*unit*.5)*depth;
   const start=Math.floor((center-w*unit*.5)/pitch)-1;
   pods.forEach((family,j)=>{
     const cell=start+j,seed=Math.sin(cell*13.4),period=5.1+.44*seed,wx=(cell+.22)*pitch;
     const anchor=w*.5+(wx-center+(near?242:0))/unit;
     const water=near?Math.min(h*.953,Math.max(h*.92,h*shore+251/unit)):h*shore+(92+seed*19)/unit;
     family.forEach((animal,k)=>{
       const {mesh,body,pose,light,wakes}=animal;
       const clock=time/period+(near?.18:.37)+cell*.29-k*.143;
       const cycle=Math.floor(clock),phase=clock-cycle,flight=.58;
       const dir=(cycle+cell)%2===0?1:-1;
       const length=(near?148:k?74:109)/unit,reach=(near?229:k?135:185)/unit,lift=near?Math.min(h*.12,81/unit):(k?48:71)/unit;
       const line=water+k*13/unit,base=anchor-k*dir*39/unit;
       const u=Math.min(1,phase/flight),angle=Math.PI*u;
       const sink=.53*length,rise=lift+sink;
       const x=base+dir*(u-.5)*reach,y=reduced?line-length*.045:line+sink-rise*Math.sin(angle);
       const tilt=reduced?-.05:Math.atan2(-rise*Math.PI*Math.cos(angle),reach)*.85;
       body.set([x,y,length,length*texture.height/texture.width]);
       pose.set([tilt,dir,line,reduced?.22:u*5.6+time*.64+k]);
       light.set([1-.48*night,1-.38*night,1-.21*night,1-focus]);
       mesh.visible=(reduced||phase<flight)&&focus<.99&&x>-length&&x<w+length;
       if(mesh.visible&&x>0&&x<w&&y<line-2&&focus<.1){
         const bw=length*.72,bh=Math.min(length*.46,line-y+length*.18);
         boxes.push({x:x-bw/2,y:y-length*.18,width:bw,height:bh,species:'river-dolphin'});
       }
       const hit=Math.asin(sink/rise)/Math.PI;
       wakes.forEach(({rim,drops},side)=>{
         const at=side?1-hit:hit,age=(phase-at*flight)*period;
         const visible=!reduced&&age>0&&age<1.38&&focus<.99;
         rim.visible=drops.visible=visible;
         if(!visible)return;
         const impact=base+dir*(at-.5)*reach;
         rim.position.set(impact,line);rim.width=(13+age*(k?69:90))/unit;rim.height=rim.width*.18;
         rim.alpha=(1-age/1.38)*(.78+.18*flash)*(1-focus);
         drops.position.set(impact,line+1/unit);drops.width=(15+Math.min(age,1)*73)/unit;
         drops.height=(8+Math.sin(Math.PI*Math.min(1,age/.66))*(k?26:42))/unit;
         drops.alpha=Math.max(0,1-age/.66)*(1-focus);
       });
     });
   });
 }
 return {draw,targets:()=>boxes,destroy(){for(const family of pods)for(const a of family)a.shader.destroy();geom.destroy();}};
}

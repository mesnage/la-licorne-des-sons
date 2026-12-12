import {Geometry,Mesh,Shader} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';

const vertex=`
in vec2 aPosition;in float aMirror;out vec2 uv;out float waterDepth,mirror;
uniform vec2 uSize;uniform vec4 uBody,uPose;
void main(){
 uv=aPosition;
 vec2 p=(uv-.5)*uBody.zw;
 // Stroke from the tail stock. The head retains its painted shape.
 p.y+=pow(1.-uv.x,2.)*uBody.w*.30*sin(uPose.w+uv.x*3.3);
 float c=cos(uPose.x),s=sin(uPose.x);
 vec2 pt=vec2((p.x*c-p.y*s)*uPose.y,p.x*s+p.y*c)+uBody.xy;
 waterDepth=pt.y-uPose.z;
 mirror=aMirror;
 if(mirror>.5){
   pt.y=uPose.z-waterDepth*.27;
   pt.x+=2.*sin(waterDepth*.27+uPose.w);
 }
 gl_Position=vec4((pt/uSize)*vec2(2.,-2.)+vec2(-1,1),0,1);
}`;
const fragment=`
precision highp float;in vec2 uv;in float waterDepth,mirror;out vec4 finalColor;
uniform sampler2D uArt;uniform vec4 uLight;
void main(){
 vec4 paint=texture(uArt,uv);
 float a=paint.a*uLight.a*(1.-smoothstep(-.6,.9,waterDepth));
 if(a<.003)discard;
 vec3 ink=paint.rgb/max(.001,paint.a);
 ink=mix(ink,vec3(.69,.90,.86),smoothstep(-4.,0.,waterDepth)*.38);
 if(mirror>.5){
   float ripple=.58+.42*sin(gl_FragCoord.y*2.7+uv.x*13.);
   ink=mix(ink,vec3(.07,.38,.42),.55);
   a*=.46*ripple*exp(waterDepth*.009);
 }
 finalColor=vec4(ink*uLight.rgb*a,a);
}`;

export function dolphinPods(stage,texture,size,reduced,near=false){
 // The underside uses the same pose and water clipping as the breaching body.
 const vertices=[],indices=[],mirror=[];
 for(const flip of [1,0]){
   const base=mirror.length;
   for(let j=0;j<=1;j++)for(let i=0;i<=24;i++){
     vertices.push(i/24,j);mirror.push(flip);
   }
   for(let i=base;i<base+24;i++)indices.push(i,i+1,i+25,i+1,i+26,i+25);
 }
 const geom=new Geometry({attributes:{
   aPosition:{buffer:new Float32Array(vertices),format:'float32x2'},
   aMirror:{buffer:new Float32Array(mirror),format:'float32'}
 },indexBuffer:new Uint16Array(indices)});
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
 function draw({w,h,unit,scroll,top,shore,time,focus,night,flash}){
   boxes=[];
   const pitch=near?820:598,depth=near?1.13:.32,center=(scroll+w*unit*.5)*depth;
   const start=Math.floor((center-w*unit*.5)/pitch)-1;
   pods.forEach((family,j)=>{
     const cell=start+j,seed=Math.sin(cell*13.4),period=4.26+.38*seed,wx=(cell+.28)*pitch;
     const anchor=w*.5+(wx-center+(near?360:0))/unit;
     // The front lane runs beyond the island toes. Even at the crest of a
     // leap the animal clears the rock, including on an ultrawide viewport.
     const water=near?(706-top+Math.max(0,h*unit-750)*.22+seed*5)/unit:h*shore+(68+seed*9)/unit;
     family.forEach((animal,k)=>{
       const {mesh,body,pose,light,wakes}=animal;
       const duration=near?1.93:k?1.43:1.75;
       const clock=(time+(near?.48:1.07)+cell*1.41-k*.59)/period;
       const cycle=Math.floor(clock),elapsed=(clock-cycle)*period;
       const dir=(cycle+cell)%2===0?1:-1;
       const length=(near?144:k?70:102)/unit,reach=(near?323:k?201:273)/unit;
       const lift=(near?58:k?37:55)/unit,sink=.53*length,rise=lift+sink;
       const line=water+k*13/unit,base=anchor-k*dir*39/unit;
       // Constant forward velocity and uniform gravity. Rotate along the tangent,
       // then let the tail finish the dive a fraction of a beat after the head.
       const u=reduced?.5:Math.min(1,elapsed/duration);
       const x=base+dir*(u-.5)*reach,y=reduced?line-length*.045:line+sink-4*rise*u*(1-u);
       const tilt=reduced?-.05:Math.atan2(4*rise*(2*u-1),reach)*.91;
       body.set([x,y,length,length*texture.height/texture.width]);
       pose.set([tilt,dir,line,reduced?.22:u*5.6+time*.64+k]);
       light.set([1-.48*night,1-.38*night,1-.21*night,1-focus]);
       mesh.visible=(reduced||elapsed<duration)&&focus<.99&&x>-length&&x<w+length;
       if(mesh.visible&&x>0&&x<w&&y<line-2&&focus<.1){
         const bw=length*.72,bh=Math.min(length*.46,line-y+length*.18);
         boxes.push({x:x-bw/2,y:y-length*.18,width:bw,height:bh,species:'river-dolphin'});
       }
       // The nose breaks the surface before the centre crosses it. Project
       // the leading half of the body onto the local flight tangent.
       const crossingSpeed=4*Math.sqrt(lift*rise);
       const pitch=Math.atan2(crossingSpeed,reach)*.91;
       const lead=length*.46;
       const hit=.5*(1-Math.sqrt(lift/rise));
       wakes.forEach(({rim,drops},side)=>{
         const at=side?1-hit:hit;
         const firstContact=at-lead*Math.sin(pitch)/crossingSpeed;
         const age=elapsed-firstContact*duration;
         const visible=!reduced&&age>0&&age<1.38&&focus<.99;
         rim.visible=drops.visible=visible;
         if(!visible)return;
         const impact=base+dir*((firstContact-.5)*reach+lead*Math.cos(pitch));
         rim.position.set(impact,line);rim.width=(17+Math.sqrt(age)*(k?82:119))/unit;rim.height=rim.width*.18;
         rim.alpha=(1-age/1.38)*(.78+.18*flash)*(1-focus);
         drops.position.set(impact-dir*age*18/unit,line+1/unit);
         drops.width=(22+Math.min(age,1)*(side?141:116))/unit;
         const splash=Math.min(1,age/.78);
         drops.height=(6+4*splash*(1-splash)*(k?25:side?53:37))/unit;
         drops.alpha=(1-splash*splash)*(1-focus)*(.96-.36*night);
       });
     });
   });
 }
 return {draw,targets:()=>boxes,destroy(){for(const family of pods)for(const a of family)a.shader.destroy();geom.destroy();}};
}

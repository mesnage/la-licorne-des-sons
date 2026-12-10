export const sky=`
precision highp float;
in vec2 vScreen;out vec4 finalColor;
uniform sampler2D uPainting;
uniform vec2 uSize;uniform vec4 uCamera,uWeather,uMoon;
float hash(vec2 p){return fract(sin(dot(mod(p,219.),vec2(71.3,17.1)))*3415.7);}
vec4 plane(float i,vec2 p){return texture(uPainting,vec2(clamp(p.x,.002,.998),(i+clamp(p.y,.003,.997))/6.));}
vec3 over(vec3 bg,vec4 fg){return bg*(1.-fg.a)+fg.rgb;}
void main(){
 vec2 q=vScreen;float t=uWeather.x,day=uWeather.y,focus=uWeather.w,shore=uMoon.x;
 float night=smoothstep(.57,.98,day),rose=exp(-((day-.64)*(day-.64)*36.));
 float span=clamp(uSize.x/uSize.y*.43,.46,.88),pan=max(0.,uCamera.x)/(2600.+max(0.,uCamera.x));
 vec2 p=vec2(.49+(q.x-.5)*span,q.y*.69/shore);
 vec3 col=plane(0.,p).rgb;
 // Distant stars stay on the celestial sphere while the basin moves below them.
 vec2 st=(p+vec2(.012*pan,0.))*vec2(168.,58.);float seed=hash(floor(st));
 float star=1.-smoothstep(.015,.13,length(fract(st)-vec2(.23+.52*seed,.48)));
 col+=vec3(.69,.86,1.)*star*step(.81,seed)*(.45+.35*night+.19*sin(t*.9+seed*28.));
 col=over(col,plane(1.,p+vec2(.012*pan,0.)));
 vec2 metric=vec2(uSize.x/uSize.y,1.);
 float comet=mod(t,18.)/2.2;
 vec2 head=vec2(.12+.84*comet,.045+.19*comet),delta=(q-head)*metric;
 vec2 dir=normalize(vec2(.84,.19)*metric);
 float tail=dot(delta,dir),side=length(delta-dir*tail);
 col+=vec3(.63,.82,1.)*exp(-side*760.)*exp(-abs(tail)*24.)*step(tail,0.)*smoothstep(.0,.13,comet)*(1.-smoothstep(.86,1.,comet));
 col=over(col,plane(2.,p+vec2(.036*pan,0.)));
 float dust=exp(-pow((p.y-.34)*9.,2.))*(.5+.5*sin(p.x*11.+t*.13));
 col=mix(col,vec3(.75,.63,.88),dust*.11);
 col=over(col,plane(3.,p+vec2(.069*pan,0.)));
 // The last halt lights the painted doorway and the three crystal tips around it.
 vec2 palace=p+vec2(.069*pan,0.);
 vec2 windowDelta=(palace-vec2(.598,.329))*vec2(2.6,1.);
 float beacon=night*(.78+.12*sin(t*1.35))+.55*uMoon.w;
 col+=vec3(.86,.61,.30)*exp(-length(windowDelta)*55.)*beacon;
 for(int k=0;k<3;k++){
   vec2 tip=(palace-vec2(.595+.018*float(k-1),.052+.073*abs(float(k-1))))*vec2(2.6,1.);
   col+=vec3(.62,.85,1.)*exp(-length(tip)*102.)*beacon;
 }
 col=over(col,plane(4.,p+vec2(.113*pan,0.)));
 vec2 world=uCamera.xz+q*uSize*uCamera.y;
 vec3 soil=mix(plane(5.,fract(world/vec2(436.,287.))).rgb,
               plane(5.,fract(vec2(world.x*.0018+world.y*.0011,world.y*.005-world.x*.0009))).rgb,.38);
 vec2 grid=world/vec2(152.,60.);float id=hash(floor(grid));vec2 d=fract(grid)-vec2(.32+.33*id,.49);
 float r=length(d*vec2(1.05,1.30)),radius=.09+.16*id;
 float lip=exp(-abs(r-radius)*78.);
 soil*=1.-.16*(1.-smoothstep(radius*.7,radius,r))+.19*lip*d.y/max(.04,r);
 soil=mix(soil,vec3(.71,.63,.77),.20+.57*focus);
 col=mix(col,soil,smoothstep(shore-.012,shore+.09,q.y));
 float duskShadow=smoothstep(.03,.91,day+.20*(q.x-.5));
 col*=mix(vec3(1.11,1.015,.98),vec3(.54,.62,.85),duskShadow*(1.-focus*.38));
 col+=vec3(.11,.035,.045)*rose;
 float shaft=pow(.5+.5*cos((p.x+.41*p.y)*38.+.13*sin(t*.18)),7.);
 col+=vec3(.97,.78,.62)*shaft*.047*(1.-night)*(1.-smoothstep(.19,.62,q.y));
 float lamp=exp(-length((q-uMoon.yz)*metric)*14.);
 col+=vec3(.56,.57,.46)*lamp*night*(1.-focus);
 finalColor=vec4(col,1.);
}`;
export const lunarTrail=`
precision highp float;
in vec2 vTrail;in float vCrossing;out vec4 finalColor;uniform vec4 uHour;
float hash(vec2 p){return fract(sin(dot(p,vec2(21.3,65.2)))*1437.);}
void main(){
 float x=vTrail.x,y=vTrail.y,e=abs(y);
 float rim=.028*sin(x*.13)+.043*sin(x*.037);
 float alpha=(1.-smoothstep(.73+rim,1.+rim,e))*uHour.a;
 float grit=hash(floor(vec2(x*.71,y*38.)));
 vec3 dust=mix(vec3(.69,.62,.76),vec3(.94,.85,.82),.43+.23*grit+.18*(1.-e));
 vec2 tile=vec2(x/43.,y*3.1);float id=hash(floor(tile));
 vec2 flake=(fract(tile)-vec2(.27+.35*id,.5))*vec2(4.,5.);
 dust+=vec3(.08,.10,.12)*(1.-smoothstep(.18,.70,length(flake)))*id*step(.49,id);
 float seam=exp(-abs(e-.77-rim)*49.)*(.25+.75*pow(.5+.5*cos(x*.094),5.));
 dust+=vec3(.11,.23,.27)*seam;dust+=vec3(.05,.07,.07)*vCrossing;
 finalColor=vec4(dust*uHour.rgb*alpha,alpha);
}`;

export const light=`
uniform vec2 uSize;
uniform vec4 uCamera,uWeather;
float hash(vec2 p){vec3 n=fract(vec3(p.xyx)*.1031);n+=dot(n,n.yzx+33.33);return fract((n.x+n.y)*n.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float night(){return smoothstep(.71,.965,uWeather.y);}
float sunset(){return smoothstep(.40,.69,uWeather.y)*(1.-smoothstep(.73,.93,uWeather.y));}
vec2 sun(){float day=uWeather.y;return vec2(.18+.64*day,.33-.24*sin(min(day/.74,1.)*3.14159)+.14*smoothstep(.71,.86,day));}
const float gapPitch=.78;
float beamSlope(){return mix(.48-.94*smoothstep(.15,.80,uWeather.y),-.48,night());}
float gapOffset(float cell){return .075*sin(cell*2.39);}
float shafts(vec2 q){
 // Project gaps in the overhead foliage onto the forest. Coordinates are in
 // viewport heights, so a shaft keeps its angle on a portrait screen.
 float aspect=uSize.x/uSize.y,cam=uCamera.x/(uCamera.y*uSize.y);
 float x=(q.x-.5)*aspect+.36*cam-q.y*beamSlope()+.29;
 float cell=floor(x/gapPitch+.5);
 float phase=cell*2.39;
 float gap=(fract(x/gapPitch+.5)-.5)*gapPitch-gapOffset(cell);
 gap+=.005*sin(uWeather.x*.19+phase)+.004*sin(uWeather.x*.27+phase*1.7);
 float width=(.033+.061*q.y)*(.89+.18*cos(phase));
 float core=gap/width, fringe=(core-1.57)/.38;
 float ribbon=exp(-core*core);
 float split=exp(-fringe*fringe);
 float leaf= .76+.24*cos(gap/(.68+.46*q.y)*173.+phase+.48*sin(uWeather.x*.31+phase));
 return (ribbon*leaf+.40*split)*(.82+.16*sin(phase+2.))*(1.-.94*uWeather.w);
}
vec3 shaftColor(){
 return mix(mix(vec3(1.,.90,.57),vec3(1.,.63,.32),sunset()),vec3(.54,.77,1.),night());
}
vec3 canopyLight(vec3 ink,vec2 q,float beam){
 float l=dot(ink,vec3(.27,.58,.15));
 vec3 hour=mix(vec3(.94,1.01,.92),vec3(1.,.70,.52),sunset());
 vec3 dusk=ink*vec3(.24,.43,.54)+vec3(.023,.037,.075);
 return mix(ink*hour,dusk,night()*(1.-uWeather.w*.33))+
    shaftColor()*beam*(.035+.16*l);
}
`;
export const sky=`
precision highp float;in vec2 vScreen;out vec4 finalColor;
uniform sampler2D uPainting;
${light}
void main(){
 vec2 q=vScreen;float cam=uCamera.x/(uCamera.y*uSize.y),aspect=uSize.x/uSize.y,t=uWeather.x;
 vec2 p=vec2((q.x-.5)*aspect,q.y);
 float cloudMask=1.-smoothstep(.28,.435,q.y);

 vec2 uv=vec2(.5+(p.x+cam*.068)/3.,.035+q.y*.938);
 uv.x=1.-abs(mod(uv.x,2.)-1.);
 vec3 ink=texture(uPainting,uv).rgb;
 // Only pale sky vapour changes. The silhouette of the gorge stays in register with its ridge.
 float vapour=cloudMask*smoothstep(.53,.82,min(ink.b,ink.r))*smoothstep(.01,.17,ink.b-ink.g+.10);
 ink=mix(ink,texture(uPainting,uv+vec2(.0028*sin(t*.14+uv.y*18.),0.)).rgb,vapour);
 float l=dot(ink,vec3(.25,.55,.20)),n=night(),s=sunset();
 vec3 evening=mix(ink*vec3(.87,.64,.68),vec3(1.,.66,.47)*l,.48+.30*cloudMask);
 vec3 nocturne=mix(vec3(.037,.067,.145),vec3(.33,.51,.58),l*l);
 vec3 c=mix(mix(ink,evening,s*.94),nocturne,n);
 vec2 delta=(q-sun())*vec2(aspect,1.);
 float r=length(delta),visible=1.-smoothstep(.73,.84,uWeather.y);
 c+=vec3(.95,.62,.34)*exp(-r*10.)*.49*visible;
 c=mix(c,vec3(1.,.95,.76),(1.-smoothstep(.022,.025,r))*visible*.87);
 float ray=shafts(q);
 c+=shaftColor()*ray*.065;
 // A small pearl moon rises behind the painted treetops at the last halts.
 vec2 lunar=(q-vec2(.72+.045*n,.27-.13*n))*vec2(aspect,1.);
 float mr=length(lunar);
 c+=vec3(.37,.58,.84)*exp(-mr*27.)*.31*n;
 float disc=1.-smoothstep(.0175,.0195,mr);
 float terminator=smoothstep(-.016,.005,lunar.x+lunar.y*.20);
 c=mix(c,mix(vec3(.40,.54,.64),vec3(.85,.91,.94),terminator),disc*n*.92);
 vec2 vapor=vec2(p.x+cam*.16+t*.013,p.y);
 float bank=noise(vapor*vec2(3.9,17.))*.67+.33*noise(vapor*vec2(9.4,39.));
 float mistHeight=(p.y-.61)*5.1;
 float mist=smoothstep(.37,.79,bank)*exp(-mistHeight*mistHeight);
 c=mix(c,mix(vec3(.89,.93,.80),vec3(.31,.44,.55),n),mist*.34);
 vec2 stars=(p+vec2(cam*.012,0))*72.;
 float point=length(fract(stars)-vec2(hash(floor(stars)),hash(floor(stars)+6.))*.75-.125);
 c+=vec3(.75,.85,1.)*(1.-smoothstep(.018,.087,point))*n*cloudMask*smoothstep(.67,.89,hash(floor(stars)+3.));
 finalColor=vec4(c,1.);
}`;

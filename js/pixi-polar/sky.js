// Four strips of the atlas contain the restored sky, distant ridge, ice arches,
// and sea pigment. The original sunset is rebuilt at its running solar position.
export const polarSky = `
precision highp float;
in vec2 vScreen;
out vec4 finalColor;
uniform sampler2D uPainting;
uniform vec2 uSize;
uniform vec4 uCamera,uWeather,uPolar;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.7,289.1)))*4375.13);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float mirror(float x){return 1.-abs(mod(x,2.)-1.);}
vec4 plane(float layer,float x,float y){return texture(uPainting,vec2(mirror(x),(layer+clamp(y,.004,.994))*.25));}
void main(){
 vec2 q=vScreen;float t=uWeather.x,day=uWeather.y,focus=uWeather.w,night=smoothstep(.57,.98,day);
 float shore=uPolar.x, ratio=uSize.x/uSize.y, span=clamp(ratio*.49,.53,.98);
 float skyY=.80*q.y/shore, pan=uCamera.x/(3600.+max(0.,uCamera.x));
 float x=.5+(q.x-.50)*span;
 float midday=sin(3.14159*day), dusk=smoothstep(.40,.70,day)*(1.-night);
 vec2 sun=vec2(.73-.38*day,shore*(.80-.53*midday)),r=(q-sun)*vec2(ratio,1.);
 vec3 sky=plane(0.,x+.024*pan,skyY).rgb;
 sky=mix(sky,sky*vec3(.75,1.05,1.17),midday*.74);
 sky=mix(sky,vec3(.86,.43,.48),dusk*.25);
 sky=mix(sky,vec3(.018,.035,.12)+sky*.073,night);
 float stars=hash(floor(q*uSize/3.3));
 sky+=night*step(.997,stars)*(.4+.4*sin(t*.71+stars*121.))*vec3(.72,.82,.95);
 float undulation=.10+.039*sin(x*9.+t*.15)+.018*sin(x*20.-t*.27);
 float folded=undulation+.024*sin(x*31.+sin(x*14.)+t*.13);
 float veil=exp(-abs(q.y-folded)*22.)*smoothstep(-.018,.043,folded-q.y+.032);
 float silk=.30+.70*noise(vec2(x*90.+sin(x*15.-t*.24),t*.09));
 sky+=night*veil*silk*mix(vec3(.07,.80,.52),vec3(.47,.20,.64),.5+.5*sin(x*8.));
 sky+=(1.-night)*(exp(-length(r)*13.)*.48+1.-smoothstep(.017,.024,length(r)))*vec3(1.,.84,.49);
 vec2 moon=(q-vec2(.76,.12))*vec2(ratio,1.);
 sky+=night*(1.-smoothstep(.016,.018,length(moon)))*smoothstep(.014,.017,length(moon+vec2(.007,-.004)))*vec3(.82,.89,.97);
 vec4 ridge=plane(1.,x+.095*pan,skyY);
 vec3 ambient=mix(vec3(1.,.96,.97),vec3(.33,.51,.79),night);
 vec3 ink=mix(sky,ridge.rgb*ambient,ridge.a);
 float mist=exp(-abs(q.y-shore)*19.)*(.25+.25*noise(vec2(x*9.-t*.11,q.y*25.)));
 ink=mix(ink,mix(vec3(.96,.80,.77),vec3(.30,.47,.59),night),mist);
 vec4 cliff=plane(2.,x+.20*pan+.014*(1.-exp(-t*.64)),skyY);
 ink=mix(ink,cliff.rgb*ambient,cliff.a);
 float z=clamp((q.y-shore)/(1.-shore),0.,1.);
 float scale=.13+z, wx=(q.x-.5)*ratio/scale+uCamera.x*.00035;
 float wy=log(1.+z*10.)*45., chop=noise(vec2(wx*5.-t*.26,wy*.19));
 float gust=noise(vec2(wx*18.+t*.22,wy*.46));
 float wave=sin(wy+chop*5.+sin(wx*6.-t*.14)-t*1.65);
 float small=sin(2.7*wy+wx*9.+gust*3.-t*2.15);
 float crest=smoothstep(.44,.94,.58*wave+.24*small+.32*chop);
 vec3 sea=mix(vec3(.36,.63,.70),vec3(.11,.38,.50),z);
 vec3 pigment=plane(3.,wx*.35+t*.012,fract(z*13.+.03*wave)).rgb;
 sea=mix(sea,pigment,.22)+crest*vec3(.085,.12,.13)*(.32+.68*gust);
 sea*=ambient;
 float glitter=exp(-abs(r.x)*7./(.24+z))*smoothstep(.08,.94,wave+.19*small);
 sea+=glitter*(.20+.68*gust)*mix(vec3(.64,.39,.18),vec3(.10,.29,.26),night);
 sea+=night*vec3(.03,.13,.09)*silk*crest;
 ink=mix(ink,sea,smoothstep(shore-.004,shore+.014,q.y));
 float angle=atan(r.x,max(.0002,r.y));
 float rays=smoothstep(.28,.72,noise(vec2(angle*8.-t*.14,3.8)))*exp(-length(r)*2.7)*smoothstep(.0,.045,r.y);
 ink=mix(ink,vec3(1.,.87,.68),rays*.32*(1.-night)*(1.-focus*.5));
 vec2 lamp=(q-uPolar.yz)*vec2(ratio,1.);
 ink+=night*(1.-focus)*exp(-length(lamp)*10.)*vec3(.48,.27,.12);
 // Ice fog settles into a broad snow shelf beneath the answer doors.
 float shelf=focus*smoothstep(shore+.025,shore+.21+.024*sin(x*11.),q.y);
 float snow=.55*noise(vec2(x*19.,q.y*42.))+.45*noise(vec2(x*51.,q.y*131.));
 vec3 snowfield=mix(vec3(.77,.85,.91),vec3(.91,.94,.96),snow);
 ink=mix(ink,snowfield*mix(vec3(1.),vec3(.77,.81,.94),night),shelf*.97);
 ink=mix(ink,vec3(.59,.68,.78),focus*night*.14);
 finalColor=vec4(ink,1.);
}`;

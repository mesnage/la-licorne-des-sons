export const meadowSky=`
precision highp float;
uniform sampler2D uPainting;
uniform vec2 uSize;
uniform vec4 uCamera,uWeather;
in vec2 vScreen;out vec4 finalColor;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float wash(vec2 p){return .56*noise(p)+.28*noise(p*2.13+6.)+.16*noise(p*4.29+12.);}
vec3 curtain(vec2 p,float t,float seed){
 // Light gathers on the lower fold. Fine parallel rays fan upward into violet.
 float x=p.x+seed;
 float bend=x*(2.9+.38*sin(seed))+t*.19+.89*sin(x*2.7-t*.082);
 float fold=sin(bend)+.28*sin(2.2*bend+.18*t);
 float hem=.195+.06*fold+.035*sin(x*8.4-t*.11)+.042*sin(x*2.6+t*.08+seed);
 float above=hem-p.y;
 float u=x+above*(.29+.48*cos(bend))+above*above*.96+t*.024;
 float fibers=.40+.40*noise(vec2(u*109.,seed))+.20*noise(vec2(u*270.,seed+3.));
 float height=.085+.10*(.5+.5*cos(x*4.7-t*.16));
 float body=exp(-max(0.,above)/height)*smoothstep(-.012,.013,above)*fibers;
 float lip=exp(-abs(above+.002)*105.);
 vec3 col=mix(vec3(.10,.94,.62),vec3(.17,.61,.89),smoothstep(.013,.09,above));
 col=mix(col,vec3(.83,.28,.84),smoothstep(.085,.18,above));
 return (body*col+lip*vec3(.12,.77,.45)*.55)*(.48+.52*noise(vec2(u*6.,seed+t*.045)));
}
// The spectral bands overlap like washes. At a second reflection their order reverses.
float bell(float x){return exp(-x*x);}
vec3 bowSpectrum(float across){
 vec3 red=vec3(1.,.26,.25)*bell((across-.76)*2.65);
 vec3 amber=vec3(1.,.78,.20)*bell((across-.33)*3.25);
 vec3 green=vec3(.23,.89,.53)*bell((across+.06)*3.2);
 vec3 blue=vec3(.22,.62,1.)*bell((across+.47)*3.1);
 vec3 violet=vec3(.64,.36,.91)*bell((across+.82)*3.5);
 return min(vec3(1.),red+amber+green+blue+violet);
}
float bowRadius(vec2 p,float aspect,float horizon,float cam,float day){
 // The centre drifts with the remote rain bank. The crown and both feet belong to one arc.
 float evening=smoothstep(.35,.76,day);
 float cx=(.11-.21*evening)*aspect-.022*cam;
 float height=min(.42,horizon-.050);
 float halfSpan=clamp(aspect*.46,.235,1.05);
 return length(vec2((p.x-cx)/halfSpan,(p.y-horizon-.045)/(height+.045)));
}
vec3 rainbows(vec3 sky,vec2 p,float aspect,float horizon,float cam,float day,float cloud,float focus){
 if(day>=.86||p.y>horizon+.015)return sky;
 float r=bowRadius(p,aspect,horizon,cam,day),width=.061;
 if(r<.71||r>1.31)return sky;
 float mist=wash(vec2((p.x+.023*cam)*3.8,p.y*9.));
 float sunshower=(.78+.22*cos(day*8.6))*(1.-smoothstep(.72,.86,day));
 float energy=sunshower*(.78+.22*mist)*(1.-.39*focus);
 // A darker band separates the bows. The diffuse inner glow is strongest near the primary.
 sky*=1.-energy*.13*smoothstep(1.026,1.08,r)*(1.-smoothstep(1.13,1.21,r));
 sky=mix(sky,vec3(1.,.96,.81),energy*.12*exp(-abs(r-.95)*10.));
 float primary=(r-1.)/width,secondary=(1.174-r)/(width*1.14);
 // Coloured light is scattered into the existing sky; the transparent edges keep its local sky colour.
 vec3 dye=bowSpectrum(primary);
 dye/=max(.001,max(dye.r,max(dye.g,dye.b)));
 float density=energy*(1.-smoothstep(.73,1.45,abs(primary)))*(.97-.16*cloud);
 vec3 illuminated=mix(sky,.22+.78*dye,.48)+(1.-sky)*dye*.55;
 sky=mix(sky,illuminated,density*.93);
 vec3 echo=bowSpectrum(secondary);
 echo/=max(.001,max(echo.r,max(echo.g,echo.b)));
 sky=mix(sky,mix(sky,.32+.68*echo,.52)+(1.-sky)*echo*.28,energy*.39*(1.-smoothstep(.70,1.44,abs(secondary))));
 return sky+vec3(1.,.91,.73)*(.074*energy*exp(-abs(primary)*.86));
}
vec4 strip(vec2 uv,float row){
 if(uv.y<0.)return vec4(0);
 float x=1.-abs(mod(uv.x,2.)-1.);
 return texture(uPainting,vec2(clamp(x,.001,.999),(row+clamp(uv.y,.002,.996))/6.));
}
vec3 lay(vec3 under,vec4 paint,float a,vec3 tint){return mix(under,paint.rgb/max(.001,paint.a)*tint,paint.a*a);}
void main(){
 float t=uWeather.x,day=uWeather.y,focus=uWeather.w,aspect=uSize.x/uSize.y;
 float night=smoothstep(.745,.947,day),sunset=smoothstep(.46,.725,day)*(1.-smoothstep(.755,.925,day));
 float dawn=1.-smoothstep(.015,.25,day),cam=uCamera.x/(uSize.y*uCamera.y);
 float viewHeight=uSize.y*uCamera.y;
 float turfEdge=(358.-uCamera.z)/viewHeight;
 float horizon=min(clamp((310.-uCamera.z)/viewHeight,.31,.45),turfEdge-.104);
 float bankDepth=clamp((turfEdge-horizon)/.171,.59,1.);
 vec2 p=vec2((vScreen.x-.5)*aspect,vScreen.y),sun=vec2((.090+1.025*day-.5)*aspect,
   horizon-.185-.173*sin(min(day/.74,1.)*3.14159)+.23*smoothstep(.705,.848,day));
 vec2 ray=p-sun;
 vec3 top=mix(vec3(.25,.57,.81),vec3(.51,.58,.80),dawn);
 vec3 rim=mix(vec3(.84,.90,.86),vec3(1.,.79,.65),dawn);
 top=mix(mix(top,vec3(.33,.22,.46),sunset),vec3(.028,.046,.14),night);
 rim=mix(mix(rim,vec3(1.,.40,.23),sunset),vec3(.105,.205,.29),night);
 vec3 c=mix(top,rim,smoothstep(-.12,horizon+.015,p.y));
 c+=.035*sunset*vec3(1.,.51,.18)*exp(-abs(p.y-horizon+.12)*7.);
 float radius=length(ray),solar=1.-smoothstep(.758,.846,day);
 c+=vec3(1.,.63,.32)*exp(-radius*9.5)*.51*solar;
 c=mix(c,mix(vec3(1.,.98,.83),vec3(1.,.81,.49),sunset),(1.-smoothstep(.023,.026,radius))*solar);
 vec2 cloud=vec2(p.x+cam*.038-t*.006,p.y);
 float billow=wash(cloud*vec2(3.8,13.)+vec2(0.,2.8));
 float wisps=wash(cloud*vec2(7.,48.)+vec2(t*.012,1.8*billow));
 float cloudAlpha=smoothstep(.42,.78,billow+.27*(wisps-.45))*.48;
 vec3 vapor=mix(vec3(.96,.93,.91),vec3(.62,.69,.83),smoothstep(.50,.8,billow)*.73);
 vapor=mix(vapor,mix(vec3(1.,.68,.46),vec3(.61,.35,.47),smoothstep(.51,.75,billow)),sunset);
 c=mix(c,vapor,cloudAlpha*(1.-night*.94));
 c=rainbows(c,p,aspect,horizon,cam,day,cloudAlpha,focus);
 // Small painted cumulus drift across the solar disc and behind the mountains.
 float air=p.x+cam*.056+t*.011;
 vec2 cloudUV=vec2(fract(air/.99+.87), (p.y-.066-.044*sin(floor(air/.99+.87)*2.1))/.168);
 if(cloudUV.y>0.&&cloudUV.y<1.){
   vec4 tuft=strip(cloudUV,5.);
   c=lay(c,tuft,.61*(1.-night),mix(vec3(1.,.98,.97),vec3(1.,.74,.65),sunset));
 }
 vec2 skyPoint=p+vec2(cam*.015,0.);
 vec2 stars=skyPoint*96.,cell=floor(stars);
 vec2 offset=vec2(hash(cell),hash(cell+7.))*.76+.12;
 float sparkle=(1.-smoothstep(.015,.089,length(fract(stars)-offset)))*smoothstep(.75,.95,hash(cell+28.));
 c+=vec3(.77,.85,1.)*sparkle*night;
 c+=vec3(.05,.074,.15)*night*exp(-abs(p.y-.20)*3.7);
 c+=(curtain(vec2(skyPoint.x*.84+.38,skyPoint.y+.11+.056*skyPoint.x),t*.72,3.)*.57+
     curtain(skyPoint+vec2(-.15,-.021),t,1.)+
     curtain(vec2(-skyPoint.x*.89+.52,skyPoint.y-.104+.046*skyPoint.x),t*.84,6.)*.62)*night*(1.-cloudAlpha*.32)*(1.-.52*focus);
 float angle=atan(ray.x,max(.009,ray.y));
 float slits=.68*noise(vec2(angle*8.+t*.046,4.1))+.32*noise(vec2(angle*19.-t*.026,2.4));
 float light=smoothstep(.31,.73,slits)*smoothstep(-.008,.072,ray.y)*exp(-radius*.95)*solar;
 vec3 rays=mix(vec3(1.,.87,.55),vec3(1.,.45,.21),sunset);
 c+=light*rays*(.20+.13*dawn+.17*sunset);
 vec3 grade=mix(mix(vec3(1.),vec3(.94,.61,.56),sunset),vec3(.25,.37,.52),night);
 vec4 peaks=strip(vec2((p.x+cam*.085)/2.05+.28,(p.y-horizon+.144)/.16),0.);
 c=lay(c,peaks,.78,grade+light*.10);
 // A still strip of lake catches the sun, then the reflected green of the curtains.
 float shore=horizon-.008+.009*sin((p.x+cam*.12)*4.2)+.004*noise(vec2((p.x+cam*.12)*41.,7.));
 float ripples=wash(vec2((p.x+cam*.13)*15.-t*.13,p.y*265.));
 float glint=exp(-abs(ray.x)*7.)*smoothstep(.36,.75,ripples)*solar;
 vec3 water=mix(vec3(.46,.66,.72),vec3(.76,.49,.48),sunset);
 water=mix(water,vec3(.065,.19,.23)+curtain(vec2(skyPoint.x,(shore-p.y)*1.8+.21),t,1.)*.32,night);
 // Only broken facets of the lake return the bow's colours below the rain bank.
 if(p.y>shore&&p.y<shore+.12&&day<.80){
   float mirror=bowRadius(vec2(p.x,2.*shore-p.y),aspect,horizon,cam,day);
   float band=(mirror-1.)/.075;
   water+=bowSpectrum(band)*.15*smoothstep(.46,.79,ripples)*solar*(1.-focus);
 }
 c=mix(c,water+glint*rays*.49+(ripples-.5)*.095,smoothstep(shore-.004,shore,p.y));
 float castleX=.25*aspect-cam*.036;
 vec2 castleUV=vec2((p.x-castleX)/.35+.5,(p.y-horizon+.126)/.169);
 if(castleUV.x>0.&&castleUV.x<1.&&castleUV.y<1.){
   vec4 castle=strip(castleUV,3.);
   c=lay(c,castle,.9*(1.-smoothstep(.78,1.,castleUV.y)),grade+light*.14);
 }
 vec4 village=strip(vec2((p.x+cam*.235)/2.07+.22,((p.y-horizon)/bankDepth-.026-.028*sin((p.x+cam*.235)*3.1))/.141),1.);
 c=lay(c,village,1.,grade+light*.17);
 vec4 hedge=strip(vec2((p.x+cam*.47)/1.96+.62,((p.y-horizon)/bankDepth-.060-.022*sin((p.x+cam*.47)*4.))/.175),2.);
 c=lay(c,hedge,1.,grade+light*.15);
 // The turf and trail share world coordinates, even late in a long journey.
 vec2 world=vec2(uCamera.x+vScreen.x*uSize.x*uCamera.y,uCamera.z+p.y*uSize.y*uCamera.y);
 float floorLine=horizon+bankDepth*(.171+.008*sin((p.x+cam*.47)*4.));
 // Ground perspective changes outside the walking lane. At hoof height the turf moves 1:1 with the trail.
 float depth=mix(1.,1.16,smoothstep(.78,.97,p.y));
 vec2 field=vec2(world.x+(uCamera.x+.5*uSize.x*uCamera.y)*(depth-1.),world.y)/vec2(1020.,560.);
 float gust=sin(world.x*.010-t*1.14+world.y*.022);
 vec2 soilUV=1.-abs(mod(field,2.)-1.);
 vec3 turf=texture(uPainting,vec2(soilUV.x,(4.+clamp(soilUV.y,.002,.997))/6.)).rgb;
 float ridge=dot(turf,vec3(.29,.57,.14));
 vec3 lawn=turf*mix(mix(vec3(.99,1.,.96),vec3(.94,.70,.65),sunset),vec3(.24,.38,.55),night);
 // Atmospheric haze joins the distant grass to the hill, then clears along the walking lane.
 float distanceMist=1.-smoothstep(floorLine-.02,floorLine+.115,p.y);
 lawn=mix(lawn,mix(vec3(.64,.74,.49),vec3(.23,.36,.41),night)*grade,distanceMist*.42);
 lawn+=night*vec3(.012,.054,.04)*ridge*(.6+.4*gust);
 lawn+=light*rays*(.07+.24*ridge)+.026*ridge*(1.-night)*gust;
 lawn=mix(lawn,mix(vec3(.59,.68,.37),vec3(.36,.44,.47),night),focus*.65);
 float fringe=.004*(noise(vec2((p.x+cam*.47)*62.,4.))-.5);
 c=mix(c,lawn,smoothstep(floorLine-.030+fringe,floorLine+.032+fringe,p.y));
 c+=light*rays*.06*(1.-focus);
 finalColor=vec4(c,1.);
}`;

import {lighting} from './light.js';

export const sky = `
precision highp float;
in vec2 vScreen;out vec4 finalColor;
${lighting}
vec3 lay(vec3 under,vec4 paint,float opacity,float light){
 return mix(under,relight(paint.rgb/max(.001,paint.a),light),paint.a*opacity);
}
// Heights are relative to the horizon. Horizontal distances live in camera-height units
// so a narrow portrait viewport shows a crop of each bank at its original proportions.
vec4 bank(vec2 p,float depth,float wind,float pitch,float elevation,float height,float id,float seed){
 float x=p.x+(uCamera.x/(uCamera.y*uSize.y))*depth+wind*uWeather.x+seed;
 float cell=floor(x/pitch),variation=hash(vec2(cell,seed));
 vec2 uv=vec2(fract(x/pitch), (p.y-elevation+.077*(variation-.5))/(height*(.84+.32*variation)));
 if(mod(cell,2.)>.5)uv.x=1.-uv.x;
 uv.y+=.004*sin(uv.x*9.+uWeather.x*.19+cell);
 return tile(uv,id);
}
void main(){
 vec2 uv=vScreen;float aspect=uSize.x/uSize.y,t=uWeather.x,n=night(),d=dusk();
 float horizon=clamp((382.-uCamera.z)/(uSize.y*uCamera.y),.38,.58);
 vec2 p=vec2((uv.x-.5)*aspect,uv.y-horizon);
 vec3 zenith=mix(vec3(.44,.55,.80),vec3(.28,.62,.86),smoothstep(.02,.23,uWeather.y));
 vec3 low=mix(vec3(1.,.79,.66),vec3(.89,.94,.98),smoothstep(.02,.23,uWeather.y));
 zenith=mix(mix(zenith,vec3(.36,.22,.46),d),vec3(.061,.087,.215),n);
 low=mix(mix(low,vec3(1.,.39,.28),d),vec3(.34,.40,.61),n);
 vec3 color=mix(zenith,low,smoothstep(-.12,horizon+.07,uv.y));
 color=mix(color,mix(zenith,low,.36),smoothstep(horizon+.14,1.25,uv.y)*.65);
 // Thin high cirrus curl horizontally, independently of the cumulus decks.
 vec2 curl=vec2(p.x+uCamera.x/(uCamera.y*uSize.y)*.028+t*.004,uv.y);
 float streak=noise(curl*vec2(3.2,29.)+vec2(0,2.4*sin(curl.x*2.7)))+
              .44*noise(curl*vec2(8.,74.));
 streak+=.19*(noise(curl*vec2(17.,93.)+streak*2.)-.5)+.095*(noise(curl*vec2(41.,188.))-.5);
 color=mix(color,mix(vec3(1.,.92,.88),vec3(.55,.65,.87),n),smoothstep(.73,1.29,streak)*.31);
 vec2 stars=vec2(p.x+.000017*uCamera.x,uv.y)*76.;
 vec2 jitter=vec2(hash(floor(stars)),hash(floor(stars)+37.))*.66+.17;
 float star=1.-smoothstep(.018,.087,length(fract(stars)-jitter));
 color+=vec3(.77,.85,1.)*star*smoothstep(.66,.93,jitter.x)*n*(.75+.25*sin(t*1.1+jitter.y*26.));
 vec2 metrics=vec2(aspect,1.);
 float sr=length((uv-sun())*metrics),mr=length((uv-moon())*metrics);
 float solar=1.-smoothstep(.74,.86,uWeather.y);
 color+=vec3(1.,.70,.35)*exp(-sr*8.)*.61*solar;
 color=mix(color,vec3(1.,.965,.79),(1.-smoothstep(.030,.033,sr))*solar);
 color+=vec3(.42,.60,.90)*exp(-mr*13.)*.55*n;
 vec2 lunar=(uv-moon())*metrics/.030;
 float seas=noise(lunar*3.+4.)*.65+noise(lunar*8.)*.35;
 color=mix(color,vec3(.89,.93,1.)*(.86+.14*seas),(1.-smoothstep(.028,.030,mr))*n);
 float haze=noise(vec2(p.x*3.+t*.026,p.y*4.8));
 float light=illumination(uv)*(.66+.34*haze);
 color=lay(color,bank(p,.075,.006,1.16,-.19,.25,2.,.98),.47,light);
 // A distant observatory crosses the horizon once in a ten-halt journey.
 // Camera lag gives the landmark a little parallax at an arrival or on a return.
 float chapterScroll=uCamera.x-6400.*floor(max(0.,(uCamera.w-320.-.001)/6400.));
 float palaceX=.38-.000085*chapterScroll;
 vec2 palaceUV=vec2((p.x-palaceX)/.55+.5,(p.y+.26)/.30);
 vec4 palace=tile(palaceUV,4.);
 color=lay(color,palace,.87,light);
 vec3 stone=palace.rgb/max(.001,palace.a);
 float gold=smoothstep(.04,.28,stone.r-stone.b)*smoothstep(.54,.91,stone.r);
 color+=vec3(.39,.20,.045)*gold*n*palace.a;
 color=lay(color,bank(p,.17,-.011,1.28,-.082,.34,3.,.46),.78,light);
 color=lay(color,bank(p,.36,.020,1.63,.045,.36,2.,.17),.90,light);
 color=lay(color,bank(p,.57,-.028,1.47,.34,.40,1.,.81),.84,light);
 color+=beamColor()*light*(.185+.10*d)*(1.-.52*uWeather.w);
 // At a question the cloud floor fills the bottom of the reverse shot.
 float clearing=smoothstep(horizon-.025,horizon+.18,uv.y)*uWeather.w;
 color=mix(color,mix(vec3(.94,.88,.90),vec3(.71,.77,.91),n)+.04*streak,clearing);
 finalColor=vec4(color,1.);
}`;

import {light} from '../pixi-canopy/light.js';

// The main cataract and the nearer shelves use the same vertical flow but
// sample their own painted water masks. The stone lip never moves.
export const flow=`
float waterfallMask(vec3 ink){
 float l=dot(ink,vec3(.23,.55,.22));
 return smoothstep(.49,.84,l)*smoothstep(-.10,.09,ink.b-ink.r+.048)
      *smoothstep(-.12,.025,ink.b-ink.g+.048);
}
vec3 falling(vec3 base,vec3 refracted,vec2 uv,float mask){
 float t=uWeather.x;
 float filament=noise(vec2(uv.x*174.,uv.y*22.-t*2.7));
 float sheet=noise(vec2(uv.x*72.,uv.y*13.-t*2.05));
 vec3 water=mix(base,refracted,.53*mask);
 return water+mask*(.65*filament+.35*sheet-.43)*vec3(.32,.33,.31);
}`;

export const fragment=`
precision highp float;in vec2 vScreen;out vec4 finalColor;
uniform sampler2D uPainting;uniform vec2 uHorn;
${light}
${flow}
// Blend a short strip at the two ends of the painting so the gorge can
// continue past the last falls without a mirrored mountain or twin orchids.
vec3 basin(vec2 p){
 float u=mod(p.x,.896);
 vec3 a=texture(uPainting,vec2(u,p.y)).rgb;
 if(u>=.104)return a;
 return mix(texture(uPainting,vec2(u+.896,p.y)).rgb,a,smoothstep(.0,.104,u));
}
void main(){
 vec2 q=vScreen;float t=uWeather.x,H=uSize.y*uCamera.y,aspect=uSize.x/uSize.y;
 float shore=uCamera.w;
 // Fixed depth in world units on every screen, even for a portrait crop.
 float width=max(1760.,H*shore*4.85);
 float u=.39+((q.x-.5)*aspect*H+uCamera.x*.104)/width;
 float y=q.y<shore?.61*q.y/shore:.61+.385*(q.y-shore)/(1.-shore);
 vec2 p=vec2(u,y);
 vec3 base=basin(p);
 float falls=waterfallMask(base)*smoothstep(.085,.29,y)*(1.-smoothstep(.585,.614,y));
 vec3 rock=falling(base,basin(p+vec2(.0009*sin(y*44.-t*2.1),.006*sin(y*81.-t*5.4))),p,falls);
 float lake=smoothstep(.601,.626,y);
 // Water close to the camera has shorter, faster-moving highlights.
 float waveX=(q.x-.5)*aspect,cam=uCamera.x/H;
 float farWater=noise(vec2((waveX+cam*.27)*26.,y*181.-t*.57));
 float closeWater=noise(vec2((waveX+cam*1.12)*17.,y*129.-t*.84));
 float rip=mix(farWater,closeWater,smoothstep(.7,.93,y));
 vec2 drift=vec2(.0023*sin(y*172.+t*.95),.0035*(rip-.50));
 vec3 water=basin(p+drift*lake);
 float glitter=smoothstep(.66,.93,rip)*(.4+.6*sin(y*262.+t)*sin(y*262.+t));
 water*=mix(vec3(.94,.99,.98),vec3(.57,.83,.88),smoothstep(.68,1.,y));
 water+=vec3(.17,.18,.15)*glitter;
 vec3 ink=mix(rock,water,lake);
 float mist=exp(-abs(y-.606)*36.)*noise(vec2(u*16.-t*.18,y*24.));
 ink=mix(ink,vec3(.89,.94,.83),mist*.37);
 vec3 c=canopyLight(ink,q,shafts(q));
 float path=exp(-abs((q.x-.65)*aspect)*6.5);
 c+=vec3(.42,.66,.85)*night()*lake*glitter*(.14+.79*path);
 c+=vec3(.53,.73,.81)*night()*falls*.32;
 c+=shaftColor()*shafts(q)*(.044+.11*mist);
 c+=vec3(.86,.61,.27)*night()*.29*exp(-length((q-uHorn)*vec2(aspect,1.))*15.)*(1.-uWeather.w);
 finalColor=vec4(c,1.);
}`;

export function waterline(top,unit,h){
 return Math.max(.295,Math.min(.47,(336-top)/(unit*h)));
}

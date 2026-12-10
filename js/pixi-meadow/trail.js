export const trailPaint=`
precision highp float;
in vec2 vTrail;in float vCrossing;uniform vec4 uHour;out vec4 finalColor;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
 float x=vTrail.x,y=vTrail.y,edge=abs(y);
 float rag=.077*sin(x*.047+y*2.)+.04*sin(x*.139)+.018*sin(x*.46);
 float grain=hash(floor(vec2(x*.71,y*42.)));
 float middle=1.-smoothstep(.20,.93,edge+rag);
 vec3 earth=mix(vec3(.63,.60,.34),vec3(.91,.79,.55),middle*.83+.13*grain);
 earth+=.025*sin(x*.028+y*3.)+.018*(grain-.5);
 vec2 p=vec2(x/24.,y*5.2);float s=hash(floor(p));
 vec2 pebble=(fract(p)-vec2(.35+.27*s,.51))*vec2(5.,9.);
 float fleck=(1.-smoothstep(.33,1.,length(pebble)))*smoothstep(.58,.78,s);
 earth=mix(earth,vec3(.67,.54,.39),fleck*.55);
 // A few uneven fieldstones emerge from the sward at raised crossings.
 vec2 sett=vec2(x/43.+.46*floor((y+1.)*2.7),(y+1.)*2.7);
 float pick=hash(floor(sett));vec2 rock=abs(fract(sett)-vec2(.49,.5));
 float rim=length(pow(rock*vec2(2.28,2.52),vec2(2.4)));
 float cap=(1.-smoothstep(.65,.97,rim))*smoothstep(.20,.39,pick);
 vec3 stone=mix(vec3(.63,.61,.48),vec3(.83,.79,.64),.33+.36*pick+.14*grain);
 earth=mix(earth,stone,cap*vCrossing*.89);
 float verge=.11*sin(x*.047)+.07*sin(x*.136+y*4.);
 float a=(1.-smoothstep(.59+.44*verge,.91+.56*verge,edge))*uHour.a;
 finalColor=vec4(earth*uHour.rgb*a,a);
}`;

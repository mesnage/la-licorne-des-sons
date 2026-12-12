export const sky=`
precision highp float;
in vec2 vScreen;out vec4 finalColor;
uniform sampler2D uPainting;
uniform vec2 uSize;
uniform vec4 uCamera,uWeather,uRealm;
float hash(vec2 p){return fract(sin(dot(p,vec2(51.37,279.52)))*4375.13);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
vec4 layer(float n,vec2 p){return texture(uPainting,vec2(clamp(p.x,.002,.998),(n+clamp(p.y,.002,.998))*.20));}
vec3 over(vec3 bg,vec4 fg){return bg*(1.-fg.a)+fg.rgb;}
void main(){
 vec2 q=vScreen;float t=uWeather.x,day=uWeather.y,focus=uWeather.w,night=smoothstep(.57,.98,day);
 float shore=uRealm.x,span=clamp(uSize.x/uSize.y*.43,.48,.86);
 float x=clamp(.596,.5*span+.003,.997-.5*span)+(q.x-.5)*span;
 float pan=uCamera.x/(3600.+max(0.,uCamera.x)),y=q.y*.858/shore;
 vec2 p=vec2(x,y);
 vec3 sky=layer(0.,p+vec2(-.009*pan,0.)).rgb;
 float gold=sin(day*3.14159),rose=exp(-pow((day-.64)*6.,2.));
 sky=mix(sky,sky*vec3(1.,.86,.86)+vec3(.08,.02,.006),rose*.85);
 sky=mix(sky,vec3(.030,.042,.12)+sky*.067,night);
 vec2 star=q*uSize/6.;float glint=hash(floor(star));
 sky+=night*step(.989,glint)*exp(-dot(fract(star)-.5,fract(star)-.5)*24.)*(.4+.4*sin(t*.71+glint*91.))*vec3(.76,.80,.96);
 vec2 aspect=vec2(uSize.x/uSize.y,1.);
 vec2 r=(q-vec2(.83-.29*day,.095+.07*(1.-gold)))*aspect;
 sky+=(1.-night)*exp(-length(r)*11.)*vec3(.40,.27,.11);
 vec2 moon=(q-vec2(.73,.095))*aspect;
 sky+=night*(1.-smoothstep(.017,.019,length(moon)))*smoothstep(.014,.017,length(moon+vec2(.008,-.004)))*vec3(.86,.89,.98);
 // Spectral corona behind the towers, turning to dancing curtains at dusk.
 float arc=length((q-vec2(.55,.41))*vec2(1.03,1.))-.387;
 vec3 spectrum=.62+.38*cos(arc*84.+vec3(0.,2.1,4.2));
 float veil=noise(vec2(q.x*24.+t*.26,q.y*2.-t*.32));
 sky+=spectrum*exp(-abs(arc)*27.)*(.22+.24*uWeather.z)*(1.-night);
 float ribbon=q.y-.09-.044*sin(q.x*8.+t*.38)-.035*veil;
 sky+=night*vec3(.21,.76,.72)*exp(-abs(ribbon)*23.)*(.14+.66*veil);
 sky+=night*vec3(.57,.25,.78)*exp(-abs(ribbon+.06)*24.)*veil;
 vec4 ridge=layer(1.,p+vec2(-.029*pan,0.));
 vec3 colour=over(sky,ridge);
 vec3 ambient=mix(vec3(1.,.97-.07*rose,.97-.10*rose),vec3(.25,.32,.54),night);
 colour=mix(colour,colour*ambient,ridge.a);
 float mist=exp(-abs(p.y-.34)*7.)*(.09+.18*noise(vec2(x*13.-t*.07,y*19.)));
 colour=mix(colour,mix(vec3(.94,.82,.87),vec3(.31,.31,.50),night),mist);
 vec2 palace=p+vec2(-.055*pan,0.);
 vec4 hill=layer(2.,palace);hill.rgb*=ambient;
 // Lanterns appear only inside the castle's painted walls.

 float windows=0.;
 for(int i=0;i<8;i++){
   float k=float(i);
   vec2 glass=vec2(.603+k*.0052,.210-.012*sin(k*2.7));
   vec2 d=(palace-glass)*vec2(2.57,1.);windows+=exp(-dot(d,d)*152000.);
 }
 hill.rgb+=hill.a*night*windows*vec3(.84,.52,.18);
 colour=over(colour,hill);
 vec2 front=p+vec2(-.085*pan,0.);
 vec4 garden=layer(3.,front);
 float wet=smoothstep(.04,.19,garden.b-garden.r)*smoothstep(.04,.13,garden.g-garden.r);
 float cascade=wet*smoothstep(.25,.43,front.y)*(1.-smoothstep(.78,.89,front.y))*exp(-pow((front.x-.638)*11.,4.));
 float threads=noise(vec2(front.x*475.,front.y*49.-t*3.));
 vec4 rippling=layer(3.,front+vec2(.0014*sin(front.y*83.-t*3.),.004*sin(front.y*160.-t*6.)));
 garden.rgb=mix(garden.rgb,rippling.rgb,cascade*.65)+cascade*threads*.14;
 garden.rgb*=ambient;
 colour=over(colour,garden);
 float wx=q.x*uSize.x*uCamera.y+uCamera.x,wy=q.y*uSize.y*uCamera.y+uCamera.z;
 float tuft=noise(vec2(wx*.014,wy*.044)),shade=noise(vec2(wx*.003-t*.046,wy*.004));
 vec2 lawn=fract(vec2(wx/335.,wy/182.));
 vec3 grass=layer(4.,lawn).rgb;
 vec3 grass2=layer(4.,fract(vec2(wx*.0027+wy*.0013,wy*.0063-wx*.0019))).rgb;
 vec3 turf=mix(grass,grass2,.29)*ambient*(.84+.21*shade);
 colour=mix(colour,turf,smoothstep(shore-.012,shore+.062,q.y));
 // The brook winds under the same crossings as the path. World coordinates
 // keep the water and its banks in place when the camera follows the walkers.
 float segment=floor((wx-320.)/640.),centre=640.+640.*segment;
 float bankY=488.+32.*sin((centre-320.)/245.)+10.*sin(centre/470.+1.3);
 float downstream=wy-bankY;
 float across=wx-centre-27.*sin(downstream*.014)-.16*downstream;
 float width=19.+21.*smoothstep(-52.,123.,downstream)+3.*sin(downstream*.053);
 float reach=step(0.,segment)*(1.-step(1.5,mod(segment,3.)))*
   smoothstep(-160.,-98.,downstream)*(1.-smoothstep(122.,178.,downstream))*(1.-focus);
 float gravel=noise(vec2(wx*.13,wy*.21));
 width+=7.*(gravel-.5);
 float margin=abs(across)-width;
 float bank=(1.-smoothstep(1.,13.,abs(margin)))*reach;
 colour=mix(colour,ambient*mix(vec3(.24,.35,.27),vec3(.87,.78,.62),gravel),bank*.86);
 float brookMask=(1.-smoothstep(width-2.,width+3.,abs(across)))*reach;
 float wave=pow(max(0.,sin(downstream*.52-t*2.7+sin(across*.22)*1.6)),9.);
 vec3 stream=mix(vec3(.23,.48,.48),vec3(.50,.75,.68),noise(vec2(wx*.018,wy*.064+t*.22)));
 colour=mix(colour,(stream+wave*.13+vec3(.44,.55,.49)*exp(-abs(margin+3.)*.28)*gravel)*ambient,brookMask*.94);
 float shafts=smoothstep(.3,.72,noise(vec2(atan(r.x,max(.0002,r.y))*8.6-t*.10,3.8)))*exp(-length(r)*2.8)*smoothstep(.0,.06,r.y);
 colour=mix(colour,vec3(1.,.91,.73),shafts*(.39-.22*night)*(1.-focus*.7));
 float lamp=exp(-length((q-uRealm.yz)*aspect)*11.);
 colour+=night*(1.-focus)*lamp*vec3(.49,.29,.12);
 colour=mix(colour,mix(turf,vec3(.67,.74,.60),.44),focus*smoothstep(shore-.01,shore+.21,q.y)*.87);
 finalColor=vec4(colour,1.);
}`;

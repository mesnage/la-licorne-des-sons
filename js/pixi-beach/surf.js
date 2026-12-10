import {tideGLSL} from './tide.js';

export const surf=`
precision highp float;
in vec2 vScreen;out vec4 finalColor;
uniform sampler2D uPainting,uBeach;
uniform vec2 uSize;
uniform vec4 uCamera,uWeather;
uniform vec4 uShoreHeights[16],uRipples[4];
uniform float uHorizon;
${tideGLSL}
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float mirror(float x){return 1.-abs(mod(x,2.)-1.);}
float sq(float x){return x*x;}
float heightAt(float i){
 float block=floor(i*.25),slot=mod(i,4.);
 vec4 row=uShoreHeights[0];
 for(int j=1;j<16;j++){if(float(j)==block)row=uShoreHeights[j];}
 return slot<1.?row.x:slot<2.?row.y:slot<3.?row.z:row.w;
}
float cellVeins(vec2 p){
 vec2 cell=floor(p),f=fract(p);float a=9.,b=9.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
   vec2 k=vec2(x,y),j=vec2(hash(cell+k),hash(cell+k+8.23));
   vec2 v=k+.17+.66*j-f;float d=dot(v,v);
   if(d<a){b=a;a=d;}else b=min(b,d);
 }
 return sqrt(b)-sqrt(a);
}
void main(){
 vec2 q=vScreen;float t=uWeather.x,day=uWeather.y,focus=uWeather.w;
 float n=smoothstep(.72,.975,day),sunset=smoothstep(.34,.66,day)*(1.-smoothstep(.72,.96,day));
 float aspect=uSize.x/uSize.y,unit=uCamera.y,H=uSize.y*unit;
 vec2 world=vec2(uCamera.x,uCamera.z)+q*uSize*unit;
 float i=q.x*63.;float k=floor(i);
 float ground=mix(heightAt(k),heightAt(min(k+1.,63.)),fract(i));
 float route=(ground-uCamera.z)/H;
 float horizon=clamp((485.-uCamera.z)/H-.27,.16,.32);
 float shelf=mix(route,max(horizon+.045,uCamera.w-.13),focus);
 float seaDepth=clamp((q.y-horizon)/max(.11,shelf-horizon),0.,1.4);
 float wy=(q.y-shelf)*H,wx=world.x;
 float seaMask=smoothstep(horizon-.001,horizon+.005,q.y);
 float skyShift=uCamera.x*.046/H;
 float width=aspect*.34;
 vec2 skyUV=vec2(mirror(.29+(q.x-.5)*width+skyShift*.80),0.);
 skyUV.y=q.y<horizon?uHorizon*q.y/horizon:uHorizon+(1.-uHorizon)*clamp(seaDepth*.92,0.,1.);
 skyUV.x+=.0055*sin(t*.078+skyUV.y*5.)*(1.-smoothstep(uHorizon-.21,uHorizon-.08,skyUV.y));
 vec3 sky=texture(uPainting,skyUV).rgb;
 // Only the water below the islands refracts. The headland keeps its silhouette.
 float openSea=seaMask*smoothstep(uHorizon+.012,uHorizon+.095,skyUV.y);
 float chop=noise(vec2(wx*.012,world.y*.096)-vec2(t*.28,t*.39));
 vec2 waterUV=skyUV+vec2(.0021*sin(seaDepth*38.-t*1.17),.007*(chop-.5))*openSea;
 vec3 painted=texture(uPainting,waterUV).rgb;
 float wetX=mirror(wx/1270.);
 vec2 sandUV=vec2(.13+wetX*.55,.46+mirror(world.y/540.)*.21);
 vec3 sand=texture(uBeach,sandUV).rgb;
 // The upper beach retains the gouache's thrift, driftwood and granite.
 float fg=smoothstep(.67,.99,q.y);
 vec2 wrackUV=vec2(mirror(.43+(q.x-.5)*aspect*.32+uCamera.x/2250.),mix(.51,1.,fg));
 vec3 wrack=texture(uBeach,wrackUV).rgb;
 sand=mix(sand,wrack,fg);
 float edge=tideReach(wx,t)-focus*25.;
 float behind=edge-wy;
 float wet=(1.-smoothstep(27.,62.,wy+5.*sin(wx*.028)))*(1.-focus*.4);
 float wetDepth=clamp((edge-wy)/101.,0.,1.);
 // Backwash exposes a darker print of the previous tongue of water.
 float lastWash=max(tideReach(wx,t-.85),tideReach(wx,t-2.0));
 float drying=smoothstep(-3.,14.,lastWash-wy)*(1.-focus);
 vec3 wetSand=sand*vec3(.78,.83,.83)+vec3(.015,.033,.039);
 sand=mix(sand,wetSand,wet*(.50+.47*drying));
 // A transparent sheet over the sand thickens into green water offshore.
 float water=smoothstep(-1.6,2.,behind);
 vec3 shallow=mix(sand,vec3(.26,.65,.66),.18+.48*wetDepth);
 shallow+=vec3(.035,.056,.046)*(chop-.40);
 vec3 color=mix(sand,shallow,water);
 float offshore=seaMask*(1.-smoothstep(-146.,-59.,wy));
 color=mix(color,painted,offshore);
 color=mix(color,sky,1.-seaMask);
 // Broken ranks of swell grow wider as they roll in towards the viewer.
 float curl=seaDepth*8.6+1.85*sqrt(max(0.,seaDepth))-.40*t+.40*noise(vec2(wx*.003,seaDepth*5.))+.16*sin(wx*.012-t*.29);
 float face=fract(curl),vary=noise(vec2(wx*.021,seaDepth*33.-t*.71));
 float breaker=(1.-smoothstep(.018,.135,abs(face-.63)))*smoothstep(.34,.77,vary)*offshore*openSea*smoothstep(.035,.30,seaDepth);
 color*=1.-.090*breaker;
 vec3 lightInk=mix(color*vec3(1.,.98,.94),color*vec3(.96,.67,.67)+vec3(.10,.033,.023),sunset);
 float value=dot(color,vec3(.27,.57,.16));
 vec3 blue=mix(vec3(.026,.058,.132),vec3(.46,.59,.70),value*value)*mix(vec3(1.),vec3(.81,.93,1.),seaMask);
 vec3 lit=mix(lightInk,blue,n*(1.-.23*focus));
 float sourceX=mix(.22+.68*day,.67,n);
 float skyY=horizon*(.52+.19*sunset-.18*n);
 vec2 toLamp=(q-vec2(sourceX,skyY))*vec2(aspect,1.);
 float radius=length(toLamp),skyOnly=1.-seaMask;
 vec3 lamp=mix(vec3(1.,.82,.52),vec3(.82,.92,1.),n);
 float glow=exp(-radius*17.)*(.25+.19*sunset);
 lit+=lamp*glow*skyOnly;
 float disc=(1.-smoothstep(.019,.021,radius))*skyOnly;
 lit=mix(lit,lamp*(.93+.07*smoothstep(-.014,.008,toLamp.x)),disc*.92);
 vec2 stars=vec2((q.x-.5)*aspect+skyShift*.12,q.y)*87.;
 float star=1.-smoothstep(.018,.085,length(fract(stars)-(.20+.60*vec2(hash(floor(stars)),hash(floor(stars)+3.)))));
 lit+=vec3(.64,.79,.99)*n*star*smoothstep(.71,.91,hash(floor(stars)+1.))*skyOnly;
 float spread=.032+.13*clamp(seaDepth,0.,1.);
 float path=exp(-sq(((q.x-sourceX)*aspect+.018*(chop-.5))/spread));
 float flicker=noise(vec2(wx*.036,world.y*.37)-vec2(t*.54,t*.86));
 lit+=lamp*path*smoothstep(.51,.84,flicker)*(.09+.33*n+.15*sunset)*seaMask*max(water,wet*.32);
 // Bubble membranes stretch along the wash. Cells dissolve into separate
 // flecks on the retreat, while the thin lip remains continuous in places.
 float lace=0.;
 if(behind> -6. && behind<60.){
   vec2 laceUV=vec2(wx*.051,behind*.115)+vec2(.17*t,.12*t);
   laceUV+=.37*vec2(chop,noise(laceUV*.44));
   float vein=cellVeins(laceUV);
   float holes=1.-smoothstep(.04,.19,vein);
   float fleck=noise(vec2(wx*.032,behind*.092)+vec2(t*.14,0.));
   float broken=smoothstep(.19,.62,fleck);
   float lip=exp(-sq((behind-.8)/(2.3+2.7*broken)));
   lace=(lip*(.50+.50*broken)+holes*exp(-max(0.,behind)/18.)*broken*smoothstep(-1.,3.,behind));
 }
 float trailing=behind-(46.+14.*sin(wx*.009-t*.46)+7.*chop);
 float rearLip=exp(-sq(trailing/3.6))*smoothstep(.38,.78,noise(vec2(wx*.020,behind*.04-t*.42)));
 lace+=rearLip*.65*water;
 if(water>.01 && behind<105. && focus<.01){
   for(int j=0;j<4;j++){
     vec4 hit=uRipples[j];float age=t-hit.z;
     if(hit.w>0. && age>=0. && age<1.3){
       vec2 delta=(world-hit.xy)*vec2(1.,2.8);
       float ring=length(delta)-(8.+age*23.);
       lace+=exp(-sq(ring/(1.3+.7*age)))*(1.-age/1.3)*hit.w*water*(.38+.62*chop);
     }
   }
 }
 float froth=clamp((lace+breaker*.67)*seaMask*(1.-.69*focus),0.,1.);
 vec3 foam=mix(mix(vec3(.985,.995,.91),vec3(1.,.85,.73),sunset),vec3(.63,.78,.90)+vec3(.25,.20,.10)*path,n);
 lit=mix(lit,foam,froth*.89);
 lit+=lamp*uWeather.z*froth*(.08+.14*flicker);
 finalColor=vec4(lit,1.);
}`;

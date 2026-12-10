export const desert=`
precision highp float;
in vec2 vScreen;out vec4 finalColor;
uniform sampler2D uPainting;uniform vec2 uSize;uniform vec4 uCamera,uWeather,uDune,uOasis;
float hash(vec2 p){return fract(sin(dot(mod(p,251.),vec2(57.7,23.1)))*9137.13);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
vec4 layer(float i,vec2 p){return texture(uPainting,vec2(clamp(p.x,.002,.998),(i+clamp(p.y,.003,.997))/6.));}
vec3 over(vec3 c,vec4 s){return c*(1.-s.a)+s.rgb;}
vec4 strip(float band,float x,float y){
 float mirrored=1.-abs(mod(x,2.)-1.);
 vec4 paint=layer(band,vec2(mirrored,y));
 return paint*smoothstep(-.006,.002,y);
}
void main(){
 // Each independent strip has its own travel distance in world units. The
 // slope stays constant at late stops and on the way back across a crossing.
 vec2 q=vScreen;float t=uWeather.x,day=uWeather.y,night=smoothstep(.57,1.,day),focus=uWeather.w,shore=uDune.x;
 float aspect=uSize.x/uSize.y,viewWorld=uSize.x*uCamera.y;
 float viewX=(q.x-.50)*viewWorld;
 float scroll=uCamera.x;
 float sunset=exp(-45.*(day-.66)*(day-.66));
 vec3 zenith=mix(vec3(.39,.66,.82),vec3(.69,.46,.58),sunset);
 vec3 horizon=mix(vec3(1.,.84,.64),vec3(1.,.67,.43),sunset);
 vec3 c=mix(zenith,horizon,smoothstep(-.08,shore*.82,q.y));
 c=mix(c,mix(vec3(.055,.078,.18),vec3(.35,.34,.49),smoothstep(.0,shore,q.y)),night);
 vec2 lightPos=vec2(.24+day*.57,.135-.10*sin(3.14159*day)+.14*day);
 vec2 sun=(q-lightPos)*vec2(aspect,1.);
 c+=vec3(.40,.27,.12)*(1.-night)*(exp(-length(sun)*11.)+.60*(1.-smoothstep(.023,.026,length(sun))));
 vec2 sph=vec2(viewX*.00023+scroll*.000008,q.y);
 vec2 grid=sph*vec2(460.,103.);float seed=hash(floor(grid));
 c+=night*step(.91,seed)*(1.-smoothstep(.045,.15,length(fract(grid)-.5)))*(.54+.21*sin(seed*76.+t))*vec3(.83,.88,1.);
 vec2 moon=(q-vec2(.31,.091))*vec2(aspect,1.);
 c+=night*(1.-smoothstep(.019,.020,length(moon)))*smoothstep(.016,.017,length(moon+vec2(.008,-.004)))*vec3(.95,.86,.63);
 // A high wisp and a denser lower bank share a wind direction. Their
 // different altitudes make them cross the sun and pass one another.
 vec4 high=strip(0.,.39+viewX/2350.+scroll*.000011-t*.0018,(q.y+.028)/.15);
 vec4 low=strip(1.,.65+viewX/1790.+scroll*.000024-t*.0045,(q.y-.062)/.23);
 vec3 cloudLight=mix(vec3(1.,.98,.96),vec3(.22,.24,.42),night);
 high.rgb*=cloudLight;low.rgb*=cloudLight;
 c=over(over(c,high*.70),low*.86);
 vec3 tint=mix(vec3(1.02,.985,.94),vec3(.39,.42,.65),night);
 float mirage=.00085*sin(t*2.7+q.y*205.)*sin(day*3.14159);
 float farX=.47+viewX/2390.+scroll*.000031+mirage;
 vec4 far=strip(2.,farX,(q.y-shore+.31)/.36);
 far.rgb=mix(far.rgb*tint,mix(horizon,vec3(.36,.34,.52),night)*far.a,.31);c=over(c,far);
 float archX=.54+viewX/2040.+scroll*.000114;
 vec4 arch=strip(3.,archX,(q.y-shore+.40)/.47);
 arch.rgb*=tint;c=over(c,arch);
 float duneX=.51+viewX/1330.+scroll*.000376;
 vec4 dunes=strip(4.,duneX,(q.y-shore+.165)/.24);
 float wind=noise(vec2(duneX*17.-t*.32,q.y*24.));
 dunes.rgb*=tint*(.94+.08*wind);
 // Wind strips a low veil of sand from the actual painted crest.
 float crest=strip(4.,duneX-.004,(q.y-shore+.165+.009)/.24).a*(1.-dunes.a);
 c=mix(c,vec3(.96,.77,.52)*tint,crest*wind*.62*(1.-focus));c=over(c,dunes);
 vec2 world=uCamera.xz+q*uSize*uCamera.y;
 vec3 sand=layer(5.,fract(world/vec2(615.,346.))).rgb;
 float comb=sin(world.y*.34+world.x*.031+3.4*sin(world.x*.012)+1.4*sin(world.y*.021));
 sand*=.94+.052*noise(world*.018)+.015*comb*(.3+.7*noise(world*.013));
 float drift=noise(vec2(world.x*.009-t*.31,world.y*.059));
 sand+=vec3(.046,.039,.020)*smoothstep(.54,.87,drift);
 vec3 ground=sand*tint;
 // A dry wash cuts through the sandstone crossings and recedes into the valley.
 float section=floor((world.x-320.)/640.),cx=640.+640.*section;
 float gy=488.+32.*sin((cx-320.)/245.)+10.*sin(cx/470.+1.3);
 float dy=world.y-gy,dx=world.x-cx-.22*dy-21.*sin(dy*.019);
 float bankWidth=8.+.035*dy+3.*sin(dy*.052)+5.*noise(world*.047);
 float wadi=abs(dx)-bankWidth;
 float reach=step(0.,section)*(1.-step(1.5,mod(section,3.)))*smoothstep(-133.,-88.,dy)*(1.-smoothstep(138.,235.,dy));
 vec3 silt=sand*mix(vec3(.75,.63,.54),vec3(.91,.83,.76),noise(world*vec2(.068,.036)))*tint;
 ground=mix(ground,silt,reach*(1.-smoothstep(-5.,8.,wadi))*.85);
 ground+=reach*exp(-abs(wadi-3.)*.28)*vec3(.10,.059,.03);
 c=mix(c,ground,smoothstep(shore-.012,shore+.095,q.y));
 vec2 pool=(q-uOasis.xy)/uOasis.zw;
 float radius=length(pool),edge=1.+.042*sin(atan(pool.y,pool.x)*7.)+.027*sin(pool.x*16.);
 float wet=(1.-smoothstep(edge-.10,edge,radius))*(1.-focus);
 vec3 water=mix(vec3(.13,.49,.50),vec3(.55,.79,.69),clamp(.24+.54*radius,0.,1.))*tint;
 float ripple=sin(pool.y*61.+sin(pool.x*8.+t*.73)*1.6-t*2.);
 // Reflected pads and flowers break into short strokes in the evening breeze.
 vec2 reflection=pool-vec2(.65,-.37);
 float stem=exp(-abs(reflection.x+.025*sin(39.*pool.y+t))*21.)*smoothstep(-.05,.25,reflection.y)*(1.-smoothstep(.26,1.,reflection.y));
 water=mix(water,vec3(.20,.36,.33)*tint,stem*.72);
 water+=vec3(.28,.22,.16)*night*exp(-abs(reflection.x+.055*sin(pool.y*31.+t))*16.)*exp(-abs(reflection.y-.60)*7.);
 water+=vec3(.20,.20,.14)*pow(max(0.,ripple),9.)*noise(pool*vec2(7.,4.)+vec2(t*.15,0.));
 float ring=abs(length((pool-vec2(.32,.90))*vec2(1.,.72))-(1.-uWeather.z)*1.48);
 water+=vec3(.37,.39,.27)*exp(-ring*38.)*uWeather.z;
 c=mix(c,water,wet);
 c+=vec3(.12,.10,.060)*exp(-abs(radius-edge+.06)*32.)*(1.-focus);
 c+=vec3(.48,.35,.13)*exp(-length((q-uDune.yz)*vec2(aspect,1.))*13.)*night*(1.-focus);
 c=mix(c,mix(sand,vec3(.88,.77,.63),.43),focus*.83*smoothstep(shore,shore+.14,q.y));
 finalColor=vec4(c,1.);
}`;
export const trailMaterial=`
precision highp float;
in vec2 vTrail;in float vCrossing;out vec4 finalColor;uniform vec4 uHour;
float hash(vec2 p){return fract(sin(dot(mod(p,239.),vec2(27.1,78.2)))*7138.);}
void main(){
 float x=vTrail.x,y=vTrail.y,edge=abs(y);
 float rag=.042*sin(x*.047)+.023*sin(x*.16);
 float grit=hash(floor(vec2(x*.83,y*46.)));
 vec3 dust=mix(vec3(.76,.52,.33),vec3(.96,.80,.57),.47+.24*grit+.18*(1.-edge));
 // Small paired tracks pressed into compact sand.
 vec2 pad=vec2((fract(x/43.)-.5)*6.5,(y+.39+.075*sin(floor(x/43.)*2.))*14.);
 dust*=1.-.20*(1.-smoothstep(.26,.88,length(pad)));
 vec2 slab=vec2(x/69.+y*.21,y*1.52);slab.x+=.37*floor(slab.y);
 vec2 seams=abs(fract(slab)-.5);
 float cut=smoothstep(.437,.50,max(seams.x,seams.y));
 vec3 stone=mix(vec3(.81,.55,.41),vec3(.90,.73,.53),hash(floor(slab))*.64+.21*grit);
 stone*=1.-.21*cut;stone+=.024*sin(x*.09+y*32.);
 // The nearest row has a vertical sandstone face underneath its sunlit lip.
 float lip=smoothstep(.62,.69,y);
 stone*=1.-.24*lip;stone+=vec3(.11,.072,.036)*exp(-abs(y-.63)*41.);
 stone*=1.-.10*lip*smoothstep(.41,.49,abs(fract(x/49.+.18)-.5));
 float alpha=(1.-smoothstep(.73+rag,1.+rag,edge))*uHour.a;
 finalColor=vec4(mix(dust,stone,vCrossing)*uHour.rgb*alpha,alpha);
}`;

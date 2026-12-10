export const woodland=`
precision highp float;
in vec2 vScreen;out vec4 finalColor;
uniform sampler2D uPainting;uniform vec2 uSize;uniform vec4 uCamera,uWeather,uForest;
float hash(vec2 p){return fract(sin(dot(mod(p,251.),vec2(31.3,53.8)))*4131.27);}
float noise(vec2 p){
 vec2 cell=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(cell),hash(cell+vec2(1.,0.)),f.x),mix(hash(cell+vec2(0.,1.)),hash(cell+1.),f.x),f.y);
}
vec4 plane(float i,vec2 p){return texture(uPainting,vec2(clamp(p.x,.002,.998),(i+clamp(p.y,.003,.997))*.2));}
vec3 over(vec3 bg,vec4 fg){return bg*(1.-fg.a)+fg.rgb;}
void main(){
 vec2 q=vScreen;float t=uWeather.x,day=uWeather.y,focus=uWeather.w,shore=uForest.x;
 float night=smoothstep(.53,1.,day),gold=1.-abs(2.*day-1.);
 float span=clamp(uSize.x/uSize.y*.48,.18,.86),pan=max(0.,uCamera.x)/(2300.+max(0.,uCamera.x));
 vec2 p=vec2(.465+(q.x-.5)*span,q.y*.46/shore);
 vec3 c=plane(0.,p).rgb;
 float noon=sin(3.14159*day);
 c=mix(c,vec3(.69,.80,.83),.31*noon);
 c=over(c,plane(1.,p+vec2(pan*.028,0.)));
 vec2 trees=p+vec2(.068*pan,0.);
 // Only green leaf tips move in the breeze. Birch bark retains its shape.
 vec4 leaves=plane(2.,trees);float leafMask=smoothstep(.01,.14,leaves.g-leaves.b)*(1.-smoothstep(.2,.41,p.y));
 vec2 wind=vec2(.0016*sin(t*1.14+trees.y*52.),.001*cos(t*.76+trees.x*66.))*leafMask;
 c=over(c,plane(2.,trees+wind));
 float fog=exp(-abs(p.y-.29)*12.)*noise(vec2(p.x*7.-t*.047,p.y*16.));
 c=mix(c,vec3(.69,.78,.70),fog*.29);
 c=over(c,plane(3.,p+vec2(.108*pan,0.)));
 vec2 world=uCamera.xz+q*uSize*uCamera.y;
 vec3 grass=mix(plane(4.,fract(world/vec2(540.,290.))).rgb,plane(4.,fract(world*.003+world.yx*vec2(.0008,-.0007))).rgb,.28);
 float shade=noise(world*.008+vec2(.065*t,0.));grass*=.83+.28*shade;
 c=mix(c,grass,smoothstep(shore-.012,shore+.095,q.y));
 // Keep water under the world-space bridge center even while the camera pans.
 float section=floor((world.x-320.)/640.),centre=640.+640.*section;
 float bank=488.+32.*sin((centre-320.)/245.)+10.*sin(centre/470.+1.3);
 float dy=world.y-bank,across=world.x-centre-sin(dy*.011)*31.-dy*.13;
 float width=24.+14.*smoothstep(-105.,100.,dy),bankDist=abs(across)-width;
 bankDist+=3.*sin(dy*.085)+2.*sin(dy*.19);
 float reach=step(0.,section)*(1.-step(1.5,mod(section,3.)))*smoothstep(-164.,-79.,dy)*(1.-smoothstep(160.,254.,dy))*(1.-focus);
 float wave=sin(dy*.43-t*2.2+2.7*sin(across*.066)+2.*noise(world*.033));
 float ripple=pow(max(0.,wave),13.)*smoothstep(.38,.78,noise(vec2(across*.10,dy*.048-t*.14)));
 vec3 water=mix(vec3(.18,.37,.38),vec3(.48,.66,.59),noise(world*.019+vec2(0.,t*.11)));
 water+=ripple*.29+exp(-abs(bankDist+2.)*.43)*.13;
 water=mix(water,grass*.67,smoothstep(-10.,1.,bankDist)*.62);
 c=mix(c,vec3(.38,.37,.23),reach*.6*exp(-abs(bankDist-2.)*.19));
 c=mix(c,water,reach*(1.-smoothstep(-2.,2.,bankDist)));
 float ray=noise(vec2((p.x+p.y*.32)*36.-t*.029,2.4));
 c+=vec3(.35,.27,.12)*smoothstep(.51,.91,ray)*exp(-1.9*q.y)*(.50+.50*gold)*(1.-night);
 vec3 ambient=mix(vec3(1.06,1.01,.92),vec3(.23,.37,.52),night);
 c*=mix(ambient,vec3(.84,.9,.82),focus*.65*smoothstep(.3,.72,q.y));
 c+=vec3(.04,.05,.085)*night;
 c+=vec3(.12,.17,.12)*ripple*reach*(1.-smoothstep(-2.,2.,bankDist))*night;
 float lamp=exp(-length((q-uForest.yz)*vec2(uSize.x/uSize.y,1.))*12.);
 c+=vec3(.62,.44,.17)*lamp*night*(1.-focus);
 c=mix(c,grass*vec3(.86,.91,.85),focus*.67*smoothstep(shore,shore+.14,q.y));
 finalColor=vec4(c,1.);
}`;

export const forestTrail=`
precision highp float;
in vec2 vTrail;in float vCrossing;out vec4 finalColor;uniform vec4 uHour;
float hash(vec2 p){return fract(sin(dot(mod(p,197.),vec2(37.1,57.6)))*9142.);}
void main(){
 float x=vTrail.x,y=vTrail.y,edge=abs(y);
 float rag=.042*sin(x*.047)+.023*sin(x*.16);
 float grit=hash(floor(vec2(x*.85,y*43.)));
 vec3 earth=mix(vec3(.55,.41,.26),vec3(.85,.71,.48),.43+.28*grit+.18*(1.-edge));
 vec2 cell=vec2(x/24.,y*5.),d=fract(cell)-.5;float seed=hash(floor(cell));
 d.y+=d.x*(seed-.5)*1.6;
 float leaf=1.-smoothstep(.28,.65,abs(d.x)*2.1+abs(d.y)*3.9);
 earth=mix(earth,mix(vec3(.60,.34,.15),vec3(.83,.64,.27),seed),leaf*.88);
 float joint=abs(fract(x/27.+.015*y)-.5);
 float grain=sin(x*.39+2.*sin(y*4.)+.7*sin(x*.11));
 vec3 board=mix(vec3(.42,.29,.17),vec3(.80,.64,.41),.53+.08*grain+.21*hash(vec2(floor(x/27.),1.)));
 board*=.66+.34*smoothstep(.018,.074,joint);
 float nail=length(vec2((fract(x/27.)-.28)*5.,(abs(y)-.72)*4.));
 board*=.72+.28*smoothstep(.04,.19,nail);
 float alpha=(1.-smoothstep(mix(.68,.92,vCrossing)+rag,1.+rag,edge))*uHour.a;
 alpha*=1.-vCrossing*(1.-smoothstep(.008,.025,joint))*.87;
 finalColor=vec4(mix(earth,board,vCrossing)*uHour.rgb*alpha,alpha);
}`;

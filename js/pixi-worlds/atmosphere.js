const common = `
precision highp float;
in vec2 vScreen;
out vec4 finalColor;
uniform vec2 uSize;
uniform vec4 uCamera;
uniform vec4 uWeather;
uniform vec3 uLight;
uniform vec3 uDusk;
float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p) {
    vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float bell(float x,float w) { return exp(-x*x/w); }
`;

const paintEffects = {
  meadow: `
    float ripple=smoothstep(.02,.13,ink.b-ink.r)*bell(p.y-.52,.003);
    ink=mix(ink,texture(uPainting,p+vec2(.004*sin(p.y*220.-t*1.5),0.)).rgb,ripple*.45);
    lit+=ripple*bell(p.x-.68,.025)*(.3+.7*pow(max(0.,sin(p.y*1100.+t*2.)),8.))*.19;
  `,
  forest: `
    float shaft=bell(q.x+q.y*.38-.72,.004)+.58*bell(q.x+q.y*.42-.54,.0019);
    float veil=noise(vec2(p.x*11.+t*.08,p.y*20.));
    lit+=shaft*bell(q.y-.29,.105)*(.2+.8*veil)*(.20+dusk*.11);
    ink=mix(ink,vec3(.69,.75,.53),veil*bell(q.y-.43,.004)*.20);
  `,
  ice: `
    float glaze=(1.-smoothstep(.15,.43,abs(ink.r-ink.b)))*bell(p.y-.55,.037);
    float streak=sin(p.x*81.+sin(p.y*32.)+t*.32)*sin(p.y*532.-t*1.7);
    lit+=glaze*pow(max(0.,streak),8.)*.18;
    float aurora=bell(q.y-(.11+.045*sin(q.x*8.+t*.11)),.003)*noise(vec2(q.x*8.-t*.07,1.3));
    ink+=dusk*aurora*vec3(.13,.25,.19)*(1.-focus*.38);
  `,
  fairy: `
    float h=(p.x-(.68-.24*p.y));
    float flow=bell(h,.0014)*bell(p.y-.49,.018)*smoothstep(.05,.18,ink.g-ink.r);
    ink=mix(ink,texture(uPainting,p+vec2(0.,.013*sin(p.y*92.-t*5.))).rgb,flow);
    lit+=flow*(.13+.14*sin(p.y*164.-t*3.));
    float arc=length((q-vec2(.59,.53))*vec2(.93,1.));
    ink+=vec3(.074,.042,.085)*bell(arc-.40,.0011)*(1.-smoothstep(.13,.46,q.y));
  `
};

const layerEffects = {
  clouds: `
    float silk=noise(vec2(q.x*4.+t*.10,q.y*14.))+noise(vec2(q.x*8.-t*.08,q.y*21.))*.4;
    float vapor=bell(q.y-.30+.039*sin(q.x*8.+t*.19),.008)*smoothstep(.31,1.,silk);
    color=mix(uLight,vec3(.75,.79,1.),q.y); alpha=vapor*.32;
  `,
  moon: `
    float curtain=bell(q.y-.20-.055*sin(q.x*9.+t*.18),.0025);
    float ribbons=noise(vec2(q.x*18.+t*.12,q.y*6.));
    vec2 meteor=vec2(fract(t*.085)*1.62-.30,.09+fract(t*.085)*.38);
    vec2 d=q-meteor;
    float tail=bell(d.y-d.x*.24,.000014)*smoothstep(-.19,0.,d.x)*(1.-smoothstep(0.,.013,d.x));
    alpha=curtain*ribbons*.35+tail*.82; color=mix(vec3(.39,.67,.95),uLight,tail);
  `,
  prehistoric: `
    float w=noise(vec2(q.x*5.-uCamera.x*.00035+t*.06,q.y*14.));
    float fog=bell(q.y-.43+.03*sin(q.x*5.),.013);
    float sun=bell(q.x+.52*q.y-.67,.010)*bell(q.y-.18,.066);
    color=mix(vec3(.82,.88,.65),uLight,sun); alpha=w*fog*.36+sun*.16;
  `,
  desert: `
    float gust=noise(vec2(q.x*9.-t*.74,q.y*39.+sin(t*.19)));
    float drift=bell(q.y-.70+.08*sin(q.x*4.+t*.37),.038);
    float heat=bell(q.y-.45,.005)*pow(.5+.5*sin(q.y*420.+t*2.+q.x*30.),5.);
    color=mix(vec3(.97,.70,.42),vec3(1.,.94,.76),gust); alpha=smoothstep(.34,.96,gust)*drift*.29+heat*.10;
  `,
  peluches: `
    vec2 ray=q-vec2(.23,.18);
    float patch=exp(-dot(ray*vec2(1.7,1.),ray*vec2(1.7,1.))*6.);
    float shade=.74+.26*sin(t*.72+q.x*8.);
    float threads=bell(q.y-.63,.045)*noise(vec2(q.x*7.+t*.07,q.y*23.))*.11;
    color=mix(uLight,vec3(1.,.94,.80),patch); alpha=(patch*shade*.31+threads);
  `
};

export function atmosphere(habitat, panorama) {
  if(!panorama)return common+`
void main(){
    float t=uWeather.x,dusk=uWeather.y,focus=uWeather.w;
    vec2 q=vScreen;
    vec3 color; float alpha;
    ${layerEffects[habitat]}
    color=mix(color,uDusk,dusk*.16);
    alpha*=1.-focus*.48;
    finalColor=vec4(color*alpha,alpha);
}`;
  const water=habitat==='fairy'?'':`
    float segment=floor((wx-320.)/640.);
    float centre=640.+segment*640.;
    float bend=wy-(488.+62.*sin((centre-320.)/245.)+17.*sin(centre/470.+1.3));
    float channel=wx-centre-48.*sin(bend*.008)-.16*bend;
    float shape=smoothstep(.35,.52,q.y)*(1.-smoothstep(.83,1.,q.y));
    float bank=(33.+57.*smoothstep(-120.,170.,bend)+6.*sin(wy*.030))*shape;
    float stream=(1.-smoothstep(bank-4.,bank+3.,abs(channel)))*shape*step(0.,segment)
        *(1.-step(1.5,mod(segment,3.)))*(1.-focus);
    vec3 surface=mix(vec3(.23,.48,.53),vec3(.56,.74,.66),noise(vec2(wx*.010,wy*.027-t*.26)));
    float streamGlint=pow(max(0.,sin(wy*.65-t*2.7+sin(wx*.079)*2.)),8.);
    float foam=(1.-smoothstep(0.,4.,abs(abs(channel)-bank)))*stream;
    ink=mix(ink,surface+uLight*(streamGlint*.13+foam*.17),stream*.95);
  `;
  return common+`
uniform sampler2D uPainting;
void main(){
    float t=uWeather.x,dusk=uWeather.y,focus=uWeather.w;
    vec2 q=(vScreen-vec2(.52,.52))/uCamera.w+vec2(.52,.52);
    float pan=sin(uCamera.x*.00065)*(.12+.26*smoothstep(.31,.93,q.y));
    float span=clamp(uSize.x/uSize.y*.35,.27,1.);
    float x=1.-abs(mod(.5+(q.x-.5)*span+pan,2.)-1.);
    vec2 p=vec2(x,clamp(q.y*.95+.015,.002,.998));
    float wind=smoothstep(.61,.95,p.y)*sin(t*1.3+p.x*24.);
    float clouds=(1.-smoothstep(.02,.24,p.y))*sin(t*.11+p.y*14.);
    p.x+=.005*wind+.005*clouds;
    vec3 ink=texture(uPainting,p).rgb;
    float lit=0.;
    ${paintEffects[habitat]}
    float wx=vScreen.x*uSize.x*uCamera.y+uCamera.x;
    float wy=vScreen.y*uSize.y*uCamera.y+uCamera.z;
    float ground=488.+62.*sin((wx-320.)/245.)+17.*sin(wx/470.+1.3);
    float trail=(1.-smoothstep(18.,74.,abs(wy-ground)+8.*sin(wx*.066)+3.*sin(wx*.132)))*(1.-focus);
    ink=mix(ink,ink*.86+uLight*.15,trail*.59);
    ${water}
    float edge=1.-smoothstep(.26,.84,length((q-vec2(.52,.43))*vec2(.93,.88)));
    ink=mix(ink,ink*(.55+.45*uDusk)+.056*uDusk,dusk*.88);
    ink*=.84+.16*edge;
    ink+=(lit+.08*uWeather.z)*uLight;
    finalColor=vec4(ink,1.);
}`;
}

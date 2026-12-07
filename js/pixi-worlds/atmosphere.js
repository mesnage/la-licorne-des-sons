import { paintedCloudDeck, sunlight } from './cloud-sea.js';
import { volcanicSky } from './volcano.js';

const effects = {
  meadow: `
    float ripple=smoothstep(.02,.13,ink.b-ink.r)*bell(p.y-.52,.003);
    ink=mix(ink,texture(uPainting,p+vec2(.003*sin(p.y*220.-t*1.5),0.)).rgb,ripple*.45);
    lit+=ripple*bell(p.x-.68,.025)*(.3+.7*pow(max(0.,sin(p.y*830.+t*2.)),8.))*.19;
  `,
  forest: `
    float veil=noise(vec2(p.x*11.+t*.08,p.y*20.));
    lit+=bell(p.x+p.y*.34-.71,.0025)*bell(p.y-.29,.105)*(.3+.7*veil)*.28;
    ink=mix(ink,vec3(.69,.75,.53),veil*bell(p.y-.43,.004)*.20);
  `,
  ice: `
    float glaze=(1.-smoothstep(.15,.43,abs(ink.r-ink.b)))*bell(p.y-.55,.037);
    float streak=sin(p.x*81.+sin(p.y*32.)+t*.32)*sin(p.y*532.-t*1.7);
    lit+=glaze*pow(max(0.,streak),8.)*.16;
    float aurora=bell(q.y-(.11+.045*sin(q.x*8.+t*.11)),.003)*noise(vec2(q.x*8.-t*.07,1.3));
    ink+=dusk*aurora*vec3(.13,.25,.19)*(1.-focus*.38);
  `,
  clouds: paintedCloudDeck,
  moon: `
    float curtain=bell(p.y-.19-.048*sin(p.x*13.+t*.14),.003);
    float ribbons=noise(vec2(p.x*18.+cloudDrift*6.+t*.12,p.y*6.));
    vec2 meteor=vec2(fract(t*.079)*1.62-.30,.05+fract(t*.079)*.25);
    vec2 d=q-meteor;
    float tail=bell(d.y-d.x*.24,.000012)*smoothstep(-.16,0.,d.x)*(1.-smoothstep(0.,.013,d.x));
    ink+=curtain*ribbons*vec3(.057,.133,.16)+tail*vec3(.39,.46,.54)*(1.-focus);
  `,
  prehistoric: volcanicSky,
  desert: `
    float gust=noise(vec2(p.x*15.-t*.59,p.y*36.+sin(t*.19)));
    float drift=bell(p.y-.50+.052*sin(p.x*8.),.038);
    ink=mix(ink,vec3(.97,.79,.55),smoothstep(.35,.91,gust)*drift*.29);
    lit+=drift*pow(.5+.5*sin(p.y*420.+t*2.+p.x*30.),5.)*.044;
  `,
  peluches: `
    vec2 ray=p-vec2(.33,.21);
    float patch=exp(-dot(ray*vec2(1.7,1.),ray*vec2(1.7,1.))*7.);
    lit+=patch*(.20+.045*sin(t*.31));
  `
};

export function atmosphere(habitat) {
  const hasWater=!['clouds','moon','peluches'].includes(habitat);
  const channel=hasWater?`
    float segment=floor((wx-320.)/640.);
    float centre=640.+segment*640.;
    float bend=wy-(488.+32.*sin((centre-320.)/245.)+10.*sin(centre/470.+1.3));
    float streamX=wx-centre-29.*sin(bend*.012)-.15*bend;
    float lip=25.+24.*smoothstep(-80.,124.,bend)+4.*sin(bend*.049);
    float wet=(1.-smoothstep(lip-4.,lip+3.,abs(streamX)))*
        smoothstep(-149.,-102.,bend)*(1.-smoothstep(110.,181.,bend))*
        step(0.,segment)*(1.-step(1.5,mod(segment,3.)))*(1.-focus);
    vec3 surface=mix(vec3(.18,.39,.45),vec3(.49,.69,.65),noise(vec2(wx*.010,wy*.027-t*.26)));
    float feather=pow(max(0.,sin(wy*.56-t*2.6+sin(wx*.079)*2.)),8.);
    ink=mix(ink,surface+uLight*feather*.12,wet*.94);
  `:'';
  return `
precision highp float;
in vec2 vScreen;
out vec4 finalColor;
uniform sampler2D uPainting;
uniform vec2 uSize;
uniform vec4 uCamera;
uniform vec4 uWeather;
uniform vec4 uPlate;
uniform vec2 uCrop;
${habitat==='prehistoric'?'uniform vec3 uVolcano;':''}
uniform vec4 uLawn;
uniform vec3 uLight;
uniform vec3 uDusk;
float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p) {
    vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float bell(float x,float w) { return exp(-x*x/w); }
float mirror(float x){return 1.-abs(mod(x,2.)-1.);}
void main(){
    float t=uWeather.x,dusk=uWeather.y,focus=uWeather.w;
    vec2 q=vScreen;
    float horizon=uPlate.x, cloudDrift=uPlate.w;
    float aim=clamp(uCrop.y+uPlate.z,.003+.5*uPlate.y,.997-.5*uPlate.y);
    float x=aim+(q.x-.50)*uPlate.y;
    float y=q.y<=horizon ? uCrop.x*q.y/horizon : uCrop.x+(q.y-horizon)*1.05;
    vec2 p=vec2(x,clamp(y,.002,.998));
    vec3 ink=texture(uPainting,p).rgb;
    float lit=0.;
    ${effects[habitat]}
    float wx=q.x*uSize.x*uCamera.y+uCamera.x;
    float wy=q.y*uSize.y*uCamera.y+uCamera.z;
    // The sample follows world coordinates, so the lawn never swims under the road.
    float field=noise(vec2(wx*.004,wy*.008));
    vec2 lawn=uLawn.xy+uLawn.zw*vec2(mirror(wx/523.+.23*field),mirror(wy/188.+.48*field));
    vec3 tufts=texture(uPainting,lawn).rgb;
    vec2 breeze=vec2(.0026*sin(wx*.019+wy*.042-t*1.49),0.);
    float foliage=smoothstep(.014,.11,tufts.g-tufts.r)*smoothstep(.02,.17,tufts.g-tufts.b);
    tufts=mix(tufts,texture(uPainting,lawn+breeze).rgb,foliage*.67);
    vec3 soil=mix(tufts*.82,tufts,.27+.73*field);
    float nearPlane=smoothstep(horizon-.013,horizon+.090,q.y);
    ${habitat==='clouds'?`
    float deckDepth=clamp((q.y-horizon)/(1.-horizon),0.,1.);
    float deckX=.50+.56*(p.x-.50)+.048*sin(t*.086)+.36*cloudDrift;
    vec3 deck=texture(uPainting,vec2(deckX,mix(uCrop.x,.964,deckDepth))).rgb;
    ink=mix(ink,deck,nearPlane);
    `:'ink=mix(ink,soil,nearPlane);'}
    ${channel}
    float key=bell(p.x+p.y*.32-.79,.036)*bell(q.y-.36,.15);
    float edge=1.-smoothstep(.28,.88,length((q-vec2(.54,.42))*vec2(.99,.88)));
    ink=mix(ink,ink*(.55+.45*uDusk)+.052*uDusk,dusk*.79);
    ink*=.80+.20*edge;
    ink+=(lit+.10*key+.04*uWeather.z)*uLight;
    ${habitat==='prehistoric'?`
    float bounce=(.25*uVolcano.x+.35*uVolcano.z)*(1.-focus*.65);
    ink+=bounce*vec3(.22,.098,.029)*(.4+edge)*(.55+.45*field);
    `:''}
    ${habitat==='clouds'?sunlight:''}
    finalColor=vec4(ink,1.);
}`;
}

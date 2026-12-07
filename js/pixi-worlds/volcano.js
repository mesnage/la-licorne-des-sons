// The crater, sunlit eastern ravine and lake are in panorama UV coordinates.
// Distances inside the plume use the painting's 3:1 aspect ratio.
export const volcanicSky = `
  vec2 vent=(p-vec2(.593,.170))*vec2(3.,1.);
  float burst=uVolcano.x, meteor=uVolcano.y;
  float shelter=1.-focus*.43;
  // Drift the illuminated cloud banks above the ridgeline. The warm colour
  // gate excludes the blue sky and the canopy in the corners of the plate.
  float ridge=.255-.101*exp(-abs(p.x-.593)*20.);
  float skyMask=(1.-smoothstep(ridge-.05,ridge,p.y))*smoothstep(.20,.33,p.x)*
                (1.-smoothstep(.78,.89,p.x))*smoothstep(.02,.19,ink.r-ink.b);
  vec2 drift=vec2(.008*sin(t*.12)+.72*cloudDrift,.0014*sin(p.x*23.+t*.22));
  ink=mix(ink,texture(uPainting,p+drift).rgb,skyMask*.86);
  float altitude=-vent.y;
  float vapour=noise(vec2(vent.x*33.-t*.32,vent.y*29.+t*.55));
  float billows=.64*vapour+.36*noise(vec2(vent.x*74.,vent.y*66.+t*.86));
  float height=clamp(altitude,0.,.20);
  float plumeCentre=height*(.18+height*2.9)+.008*sin(41.*height-t*.8)*smoothstep(0.,.06,height);
  float radius=.008+height*(.22+.24*burst);
  float plume=(1.-smoothstep(.48,1.30,abs(vent.x-plumeCentre)/(radius+.001)+(.5-billows)*1.6))
              *smoothstep(-.003,.009,altitude);
  vec3 smoke=mix(vec3(.29,.24,.34),vec3(.99,.74,.57),smoothstep(.18,.84,billows+.24*(vent.x-plumeCentre)/radius));
  smoke=mix(smoke,vec3(1.,.51,.19),burst*exp(-height*32.));
  ink=mix(ink,smoke,plume*(.49+.39*burst)*shelter);
  // A forked incandescent flow follows the slope below the lip.
  float down=vent.y;
  float gully=down*(1.12+down*4.)+.0032*sin(126.*down);
  float flow=exp(-abs(vent.x-gully)*450.)+.55*exp(-abs(vent.x-down*.44-.002*sin(down*155.))*610.);
  float lava=flow*smoothstep(-.002,.005,down)*(1.-smoothstep(.055,.185,down))*
             (.45+.55*burst)*(.78+.22*sin(down*184.-t*2.2));
  float heat=exp(-length(vent*vec2(1.,1.4))*27.)*(.25+.75*burst);
  ink+=shelter*(heat*vec3(.49,.19,.035)+lava*vec3(.93,.34,.045));
  if(abs(vent.x)<.12 && altitude>-.018 && altitude<.15 && burst>.005){
    for(int i=0;i<15;i++){
      float k=float(i), age=fract(t*(.37+.016*k)+k*.618);
      float side=sin(k*23.75);
      vec2 bomb=vec2(side*(.015+.086*burst)*age,
                  -(.11+.29*burst)*age*(1.-age)+.012*age*age);
      vec2 d=vent-bomb;
      float ember=exp(-dot(d,d)*166000.)*(1.-age)*burst;
      ink+=ember*vec3(1.6,.69,.16)*shelter;
    }
  }
  float lake=bell(p.y-.507,.00042)*bell(p.x-.652,.0011)*smoothstep(.025,.16,ink.g-ink.r+.09);
  float wave=sin(p.y*800.-t*2.+3.*sin(p.x*66.+t*.42));
  ink+=lake*pow(max(0.,wave),5.)*(.12+.32*burst)*vec3(1.,.69,.32);
  // Keep the meteor broadside to the camera for both portrait and landscape.
  vec2 sky=vec2((q.x-mix(-.29,1.33,meteor))*uSize.x/uSize.y,
                 q.y-(.020+.165*meteor));
  vec2 direction=normalize(vec2(1.62*uSize.x/uSize.y,.165));
  float along=dot(sky,direction), crosswind=dot(sky,vec2(-direction.y,direction.x));
  float trail=smoothstep(-.38,-.045,along)*(1.-smoothstep(-.004,.012,along));
  float width=.0035+.016*max(-along,0.);
  float streak=exp(-abs(crosswind+.002*sin(along*59.-t*4.))/width)*trail;
  float wake=exp(-abs(crosswind-.009*sin(along*29.+t*1.6))*100.)*trail*
             noise(vec2(along*31.-t*1.4,crosswind*125.));
  float glow=exp(-length(sky)*30.);
  float flare=uVolcano.z*shelter;
  ink+=flare*(vec3(.98,.48,.19)*streak+vec3(.42,.27,.25)*wake+vec3(1.,.86,.64)*glow);
  ink=mix(ink,vec3(1.,.96,.79),flare*exp(-dot(sky,sky)*24000.));
  // The incandescent leading edge wraps a visible, tumbling stone core.
  vec2 stone=vec2(along/.021,crosswind/.012);
  float rim=length(stone)+.12*sin(3.*atan(stone.y,stone.x)+t*2.);
  float solid=(1.-smoothstep(.85,1.08,rim))*flare;
  float hot=smoothstep(-.30,1.,stone.x+.31*stone.y)+.22*smoothstep(.35,1.,rim);
  vec3 rock=mix(vec3(.45,.19,.16),vec3(1.,.88,.53),min(1.,hot));
  ink=mix(ink,rock,solid);
  vec2 fragment=vec2(along+.067,crosswind-.012-.003*sin(t*4.));
  ink+=flare*exp(-length(fragment*vec2(.65,1.))*170.)*vec3(.95,.60,.29);
  float fog=noise(vec2(p.x*14.+cloudDrift*4.-t*.07,p.y*26.))*bell(p.y-.47,.009);
  ink=mix(ink,vec3(.82,.75,.66),fog*.24);
  float shafts=noise(vec2((p.x+.35*p.y)*37.-t*.065,1.8));
  lit+=shafts*bell(p.x+.35*p.y-.76,.012)*bell(p.y-.32,.071)*.25;
`;

const ramp = x => {
  const v=Math.max(0,Math.min(1,x));
  return v*v*(3-2*v);
};

// Both the performers and the shader follow the scene clock. The meteor
// lights the valley on approach and the travellers turn back after it passes.
export function volcanicCue(time, reduced, cue) {
  const cycle=(time+2)%19;
  const meteor=(time+1)%14;
  cue[0]=reduced?.26:ramp(cycle/2.7)*(1-ramp((cycle-3.1)/4.6));
  cue[1]=Math.min(1,meteor/4.2);
  cue[2]=reduced?0:ramp(meteor/.75)*(1-ramp((meteor-3.6)/.60));
  return reduced?0:ramp((meteor-.92)/.75)*(1-ramp((meteor-3.2)/1.1));
}

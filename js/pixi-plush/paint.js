import {roomDepth as D} from './layout.js';
export const room=`
precision highp float;
in vec2 vScreen;out vec4 finalColor;
uniform sampler2D uPainting;uniform vec2 uSize;uniform vec4 uCamera,uWeather,uRoom;
float hash(vec2 p){return fract(sin(dot(mod(p,191.),vec2(57.7,23.1)))*9137.13);}
vec3 swatch(float n,vec2 p){return texture(uPainting,vec2(clamp(p.x,.002,.998),(n+clamp(p.y,.003,.997))/3.)).rgb;}
void main(){
 vec2 q=vScreen;float t=uWeather.x,day=uWeather.y,focus=uWeather.w,shore=uRoom.x;
 float night=smoothstep(.55,1.,day),scale=uSize.y*uCamera.y;
 vec2 world=uCamera.xz+q*uSize*uCamera.y;
 float dx=(q.x-.5)*uSize.x*uCamera.y,center=uCamera.x+.5*uSize.x*uCamera.y;
 float wallX=dx+center*${D.wall};
 vec3 paper=swatch(1.,fract(vec2(wallX/156.,q.y*scale/208.)));
 vec3 wall=mix(vec3(.94,.80,.69),paper,.32);
 float wx=mod(wallX+858.,1420.)-710.;
 vec2 windowUV=vec2(wx/(scale*.78)+.5,(q.y+.035)/(shore*.80));
 vec2 border=min(windowUV,1.-windowUV);
 float frame=1.-smoothstep(.0,.009,-min(border.x,border.y));
 // The source includes a toy below the sill. Keep the crop within the curtains.
 float curtainEdge=(1.-smoothstep(.06,.25,windowUV.x)) + smoothstep(.78,.97,windowUV.x);
 vec2 fabricUV=windowUV+vec2(.004*sin(t*1.1+windowUV.y*5.)*windowUV.y*curtainEdge,0.);
 vec3 windowPaint=swatch(0.,vec2(fabricUV.x,fabricUV.y*.82));
 float sill=(1.-smoothstep(.527,.538,abs(windowUV.x-.5)))*smoothstep(.988,1.005,windowUV.y)*(1.-smoothstep(1.056,1.068,windowUV.y));
 float molding=(1.-smoothstep(.501,.519,abs(windowUV.x-.5)))*(1.-smoothstep(1.016,1.025,windowUV.y));
 wall=mix(wall,vec3(.69,.48,.35),molding);
 wall=mix(wall,mix(vec3(.64,.42,.31),vec3(.92,.73,.53),smoothstep(1.01,1.033,windowUV.y)),sill);
 float pane=smoothstep(.16,.24,windowUV.x)*(1.-smoothstep(.78,.89,windowUV.x))*(1.-smoothstep(.78,.89,windowUV.y));
 // Keep the mullions and curtain trim the color of wood in moonlight.
 pane*=smoothstep(-.04,.17,windowPaint.b-windowPaint.r+.20);
 vec2 starfield=windowUV*vec2(41.,26.);
 float star=step(.93,hash(floor(starfield)))*(1.-smoothstep(.04,.11,length(fract(starfield)-.5)));
 windowPaint=mix(windowPaint,vec3(.16,.21,.38)+windowPaint*.22+star*.67,night*pane);
 wall=mix(wall,windowPaint,frame);
 float skirting=smoothstep(shore-.045,shore-.039,q.y);
 wall=mix(wall,vec3(.73,.52,.42)+.07*sin(q.y*570.),skirting*.89);
 // The train runs on the hardwood strip beyond the play rug.
 float z=(q.y-shore)/max(.001,1.-shore);
 float depth=mix(${D.wall},${D.rail},smoothstep(${D.wallLine},${D.railLine},z));
 depth=mix(depth,1.,smoothstep(${D.railLine},${D.rugLine},z));
 depth=mix(depth,${D.front},smoothstep(.78,${D.frontLine},z));
 float floorX=center+dx/depth;
 float board=floor(z*23.),joint=abs(fract(floorX/510.+.413*board)-.5);
 float grain=sin(floorX*.013+7.*sin(z*97.)+.7*sin(floorX*.038));
 vec3 wood=mix(vec3(.67,.45,.32),vec3(.92,.72,.49),.59+.10*grain+.15*hash(vec2(board,3.)));
 wood*=1.-.18*max(smoothstep(.467,.5,joint),smoothstep(.43,.5,abs(fract(z*23.)-.5)));
 vec3 rug=swatch(2.,fract(vec2(floorX,world.y)/vec2(740.,408.)));
 rug=mix(rug,vec3(.87,.64,.65),.23)*(.96+.058*hash(floor(vec2(floorX,world.y)*.8)));
 float rugEdge=.19+.008*sin(floorX*.036);
 float edging=exp(-abs(z-rugEdge-.017)*237.);
 rug=mix(rug,vec3(.97,.81,.66),edging*.74);
 vec3 surface=mix(wood,rug,smoothstep(rugEdge-.003,rugEdge+.004,z));
 float gauge=(z-${D.railLine})*(1.-shore)*scale;
 float sleeper=(1.-smoothstep(.23,.32,abs(fract((dx+center*${D.rail})/31.)-.5)))*(1.-smoothstep(5.,6.5,abs(gauge+3.)));
 float rails=max(1.-smoothstep(.65,1.7,abs(gauge)),1.-smoothstep(.60,1.65,abs(gauge+6.)));
 float railBed=1.-smoothstep(6.6,8.1,abs(gauge+3.));
 surface=mix(surface,vec3(.70,.51,.34)+.031*sin((dx+center*${D.rail})*.08),railBed*.78*(1.-.6*focus));
 surface=mix(surface,vec3(.49,.31,.215),sleeper*.86*(1.-.6*focus));
 surface=mix(surface,vec3(.90,.73,.51),rails*(1.-.6*focus));
 vec3 c=mix(wall,surface,smoothstep(shore-.004,shore+.009,q.y));
 float beam=exp(-abs(wx/scale+(q.y-.17)*.72)*4.)*smoothstep(.18,.65,q.y);
 c+=vec3(.21,.15,.06)*beam*(1.-night);
 c*=mix(vec3(1.015,.985,.93),vec3(.41,.44,.67),night*(1.-focus*.43));
 c+=vec3(.54,.36,.15)*night*(1.-focus)*exp(-length((q-uRoom.yz)*vec2(uSize.x/uSize.y,1.))*13.);
 finalColor=vec4(c,1.);
}`;
export const ribbon=`
precision highp float;
in vec2 vTrail;in float vCrossing;out vec4 finalColor;uniform vec4 uHour;
void main(){
 float x=vTrail.x,y=vTrail.y,edge=abs(y);
 float patch=floor(x/81.), seam=abs(fract(x/81.)-.5);
 float weave=sin(x*1.35)*sin(y*124.);
 vec3 velvet=mix(vec3(.75,.49,.50),vec3(.96,.75,.66),.53+.12*cos(x*.016)+.06*weave);
 float puff=cos(y*1.43)*(.69+.31*cos((seam-.25)*6.28));
 vec3 cushion=mix(vec3(.76,.60,.73),vec3(.82,.72,.81),.5+.5*sin(patch*4.3))*(.84+.22*puff);
 cushion*=1.-.19*smoothstep(.44,.49,seam);
 vec3 fabric=mix(velvet,cushion,vCrossing);
 float stitch=(1.-smoothstep(.018,.049,abs(edge-.74)))*smoothstep(.12,.25,fract(x/12.))*(1.-smoothstep(.68,.81,fract(x/12.)));
 fabric=mix(fabric,vec3(1.,.92,.74),stitch*.85);
 // Each cushion pinches in slightly at its join. Small diagonal crosses read as embroidery.
 float pinch=.14*smoothstep(.35,.50,seam)*vCrossing;
 vec2 crossUV=fract(vec2(x/24.,y*3.2))-.5;
 float crossThread=(1.-smoothstep(.014,.059,abs(abs(crossUV.x)-abs(crossUV.y))))*(1.-smoothstep(.095,.16,length(crossUV)));
 fabric+=vec3(.11,.08,.048)*crossThread*vCrossing;
 float a=(1.-smoothstep(.85-pinch,1.-pinch,edge))*uHour.a;
 finalColor=vec4(fabric*uHour.rgb*a,a);
}`;

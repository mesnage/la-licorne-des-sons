import {roomLayout as L} from './layout.js';

export const room=`
precision highp float;
in vec2 vScreen;out vec4 finalColor;
uniform sampler2D uPainting,uTheatre,uWool;
uniform vec2 uSize;uniform vec4 uCamera,uWeather;
float mirror(float x){return 1.-abs(mod(x,2.)-1.);}
float gauss(float x){return exp(-x*x);}
float band(float x,float lo,float hi,float feather){
 return smoothstep(lo-feather,lo+feather,x)*(1.-smoothstep(hi-feather,hi+feather,x));
}
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
void main(){
 vec2 world=uCamera.xz+vScreen*uSize*uCamera.y;
 float t=uWeather.x,day=uWeather.y,focus=uWeather.w;
 float night=smoothstep(.55,1.,day),dusk=smoothstep(.29,.62,day)*(1.-smoothstep(.66,.93,day));
 float phase=(world.x+${L.panelOffset}.)/${L.panelWidth}.;
 float a=mod(phase+.5,2.)-.5,b=mod(phase-.5,2.)-.5;
 float windowRoom=1.-smoothstep(.48,.52,abs(a-.5));
 float wallY=.722+(world.y-${L.skirting}.)/465.;
 // Keep the entire back wall and its contact shadows in one painting.
 // Only foliage beyond the glazing and the free curtain hems catch the breeze.
 float outside=band(a,.375,.592,.004)*band(wallY,.045,.48,.012);
 float hem=(band(a,.315,.345,.007)+band(a,.624,.665,.006))*band(wallY,.34,.54,.035);
 float glazing=(1.-band(a,.433,.445,.002))*(1.-band(a,.494,.510,.002))*(1.-band(a,.560,.569,.002))
              *(1.-band(wallY,.339,.364,.005))*(1.-band(wallY,.181,.207,.004));
 float dy=wallY>.96?.96-.14*(1.-mirror(1.+(wallY-.96)/.14)):wallY;
 vec2 au=vec2(clamp(a,.001,.999),clamp(dy,.002,.999)),bu=vec2(clamp(b,.001,.999),au.y);
 au.x+=.0014*outside*glazing*sin(t*.71+a*47.)+.0020*hem*sin(t*.94+wallY*9.);
 // Both plates meet at the same skirting and dado, including at a panel join.
 bu.y=dy<.49?bu.y*(.448/.49):dy<.722?.448+(dy-.49)*(.274/.232):bu.y;
 vec3 windowPaint=texture(uPainting,au).rgb,stagePaint=texture(uTheatre,bu).rgb;
 if(wallY<.0){
   // The top cornice continues into a plaster ceiling on tall screens.
   vec2 plaster=vec2(.025+.031*mirror(world.x/98.),.025+.055*mirror(world.y/87.));
   windowPaint=mix(vec3(.87,.75,.64),texture(uPainting,plaster).rgb,.16);
   float plank=mirror((world.y+49.)/53.);
   windowPaint*=.96+.04*smoothstep(0.,.07,plank);
   stagePaint=windowPaint;
 }
 vec3 ink=mix(stagePaint,windowPaint,windowRoom);
 float post=abs(fract(phase+.5)-.5)*${L.panelWidth}.;
 float trim=(1.-smoothstep(3.,4.5,post))*band(wallY,.0,.72,.002);
 ink=mix(ink,vec3(.69,.54,.35)+gauss(post/1.6)*.18,trim*.85);
 float cornice=band(wallY,-.030,.003,.0015);
 ink=mix(ink,mix(vec3(.56,.39,.27),vec3(.92,.77,.56),smoothstep(-.024,-.009,wallY)),cornice);
 // The whole room is one rigid set, including the oval-ended rail joints.
 float gauge=world.y-${L.rail}.;
 float railBed=band(gauge,-11.,2.2,.7);
 float joint=mirror((world.x+20.)/97.);
 vec3 maple=mix(vec3(.69,.46,.27),vec3(.88,.68,.44),.52+.22*sin(world.x*.055+gauge*.62));
 maple*=1.-.24*(1.-smoothstep(.003,.018,joint));
 float grooved=gauss((gauge+6.6)/1.2)+gauss((gauge+.6)/.98);
 maple*=1.-.47*grooved;
 ink*=1.-.22*gauss((gauge-3.1)/2.8);
 ink=mix(ink,maple,railBed);
 float back=${L.runnerBack}.,front=${L.runnerFront}.;
 float nap=(world.y-back)/(front-back),edge=(sin(world.x*.052)+.5*sin(world.x*.163))*.72;
 float coverage=band(world.y-edge,back,front,.95)*(1.-.22*focus);
 ink*=1.-.22*gauss((world.y-front-1.7-edge)/3.);
 vec3 wool=texture(uWool,vec2(.005+.99*mirror(world.x/679.),clamp(nap,.002,.998))).rgb;
 ink=mix(ink,wool,coverage);
 // A window-shaped patch remains attached to the floor as the light turns.
 float foot=smoothstep(.704,.79,wallY);
 float beamX=a-(.49+(world.y-${L.skirting}.)*(.00035+.00024*dusk));
 float patch=gauss(beamX/.128)*foot*windowRoom;
 float bars=(1.-.58*gauss((beamX-.036)/.005))*(1.-.58*gauss((beamX+.050)/.005));
 ink+=vec3(.19,.131,.044)*patch*bars*(1.-night)*(.72+.07*sin(t*.27));
 vec3 amber=ink*vec3(1.,.86,.76)+vec3(.052,.026,.008);
 vec3 nocturne=ink*vec3(.38,.43,.62)+vec3(.024,.022,.052);
 vec3 color=mix(mix(ink,amber,dusk),nocturne,night*(1.-.33*focus));
 color+=vec3(.12,.17,.27)*patch*bars*night;
 float panes=outside*glazing*windowRoom;
 color=mix(color,ink*vec3(.19,.30,.48)+vec3(.025,.055,.12),panes*night*.88);
 vec2 lunar=(vec2(a,wallY)-vec2(.539,.115))*vec2(3.35,1.);
 float crescent=(1.-smoothstep(.030,.033,length(lunar)))*smoothstep(.029,.032,length(lunar-vec2(-.014,-.008)));
 color+=vec3(.77,.85,.85)*night*panes*crescent;
 vec2 lightUV=(vec2(b,wallY)-vec2(.806,.225))*vec2(2.2,1.);
 color+=vec3(.82,.43,.13)*exp(-length(lightUV)*10.)*night*(1.-windowRoom);
 // At bedtime a star projector slowly turns across the walls and the rug.
 // The projected shapes follow the room camera and fade during questions.
 if(night>.001&&focus<.99){
   vec2 panel=vec2(mod(world.x+210.,840.)-420.,world.y-130.);
   float angle=.16*sin(t*.23)+.00035*panel.y;
   vec2 p=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*panel;
   vec2 id=floor(p/108.);
   float seed=hash(id);
   vec2 delta=mod(p,108.)-54.+(vec2(seed,hash(id+17.))-.5)*49.;
   float r=length(delta);
   float starAngle=atan(delta.y,delta.x)+t*.13+seed*9.;
   float wedge=mod(starAngle+ .62832,1.25664)-.62832;
   float star=r*(cos(wedge)+2.4*abs(sin(wedge)));
   float shape=1.-smoothstep(8.+seed*10.,12.+seed*10.,star);
   float beam=gauss(panel.x/326.)*(1.-smoothstep(325.,740.,panel.y));
   float sparkle=beam*(.62+.38*sin(t*.91+seed*53.))*(.47*shape+.22*gauss(r/22.));
   color+=mix(vec3(.62,.85,1.),vec3(1.,.79,.4),seed)*sparkle*night*(1.-focus);
 }
 finalColor=vec4(color,1.);
}`;

// The painted stream is split into hand-placed cascades. The lower part of the
// picture is remapped onto the actual walkable terrain used by the SVG rig.
export const falls = `
precision highp float;
in vec2 vScreen;
out vec4 finalColor;
uniform sampler2D uPainting;
uniform vec2 uSize;
uniform vec4 uCamera;
uniform vec4 uWeather;
uniform vec4 uFraming; // shoreline, field of view, valley scroll, cloud scroll
float bell(float x,float w){return exp(-x*x/w);}
float fold(float x){return 1.-abs(mod(x,2.)-1.);}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){
    vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float sheet(vec2 p,vec2 top,vec2 foot,vec2 width){
    float h=(p.y-top.y)/(foot.y-top.y);
    float x=mix(top.x,foot.x,clamp(h,0.,1.));
    float w=mix(width.x,width.y,clamp(h,0.,1.));
    return (1.-smoothstep(w*.72,w,abs(p.x-x)))*smoothstep(-.02,.16,h)*(1.-smoothstep(.88,1.1,h));
}
void main(){
    float t=uWeather.x,dusk=uWeather.y,focus=uWeather.w;
    vec2 q=vScreen;
    float horizon=uFraming.x;
    float aim=clamp(.634+uFraming.z,.003+.5*uFraming.y,.997-.5*uFraming.y);
    float x=aim+(q.x-.50)*uFraming.y;
    // Geometry is rigid. Only the water, grass tips and veils of cloud sample animated coordinates.
    float y=q.y<=horizon ? .86*q.y/horizon : .86+1.12*(q.y-horizon);
    vec2 p=vec2(x,clamp(y,.002,.995));
    vec3 paint=texture(uPainting,p).rgb;

    vec2 cloudUV=vec2(q.x*5.2+uFraming.w*8.-t*.026,p.y*23.);
    float clouds=noise(cloudUV)+noise(cloudUV*2.15+vec2(-t*.012,3.8))*.32;
    float openSky=smoothstep(.04,.19,paint.b-paint.r)*(1.-smoothstep(.07,.19,p.y));
    float haze=smoothstep(.52,1.05,clouds)*openSky*bell(p.y-.076,.012);
    paint=mix(paint,vec3(.99,.88,.90),haze*.33);
    float flow=sheet(p,vec2(.668,.269),vec2(.680,.368),vec2(.008,.015))
              +sheet(p,vec2(.671,.393),vec2(.653,.586),vec2(.052,.031))
              +sheet(p,vec2(.607,.546),vec2(.624,.627),vec2(.014,.019))
              +sheet(p,vec2(.609,.653),vec2(.609,.784),vec2(.064,.062));
    float aqua=smoothstep(.032,.15,paint.b-paint.r);
    flow=clamp(flow*aqua,0.,1.);
    vec2 trail=vec2(sin(p.y*146.-t*3.+p.x*120.)*.0013,
        sin(p.y*109.-t*6.+p.x*182.)*.0065);
    vec3 current=texture(uPainting,p+trail).rgb;
    paint=mix(paint,current,flow*.47);
    float filaments=noise(vec2(p.x*590.+sin(p.y*18.)*2.,p.y*24.-t*2.7));
    paint+=flow*(.028+.15*smoothstep(.57,.91,filaments))*vec3(.69,1.,.96);
    float lake=smoothstep(.045,.15,paint.g-paint.r)*bell(p.y-.829,.0016);
    float wave=pow(max(0.,sin(p.y*1760.-t*3.8+6.*sin(p.x*29.+t*.42))),7.);
    paint+=vec3(.10,.15,.13)*lake*wave;
    vec2 plume=(p-vec2(.634,.785))*vec2(5.3,18.);
    float spray=exp(-dot(plume,plume)*3.2)*noise(p*vec2(27.,32.)+vec2(t*.28,-t*.11));
    float veil=bell(p.y-.738,.020)*bell(p.x-.63,.071)*
        smoothstep(.34,.89,noise(vec2(p.x*11.+t*.08,p.y*29.-t*.024)));
    paint=mix(paint,vec3(.85,.94,1.),spray*.30+veil*.17);
    // Sample the central meadow as a separate near plane. Keep the brush marks
    // proportionate rather than stretching the few rows below the lake.
    float wx=vScreen.x*uSize.x*uCamera.y+uCamera.x;
    float wy=vScreen.y*uSize.y*uCamera.y+uCamera.z;
    float glade=noise(vec2(wx*.0027,wy*.0064));
    vec2 lawn=vec2(.429+.149*fold(wx/511.),.884+.069*fold((wy+sin(wx*.009)*23.+glade*74.)/101.));
    vec2 second=vec2(.442+.11*fold((wx*.27+wy*.61)/173.),.887+.061*fold((wy*.73-wx*.18)/83.));
    vec3 tuft=texture(uPainting,lawn).rgb;
    float leaf=smoothstep(.014,.10,tuft.g-tuft.r)*smoothstep(.018,.19,tuft.g-tuft.b);
    float breeze=sin(wx*.018-t*1.1+wy*.024)*sin(wy*.026-t*.49);
    vec3 leaves=texture(uPainting,lawn+vec2(.0031*breeze,.0012*breeze)).rgb;
    vec3 turf=mix(mix(tuft,leaves,leaf*.68),texture(uPainting,second).rgb,.31);
    turf=mix(turf*vec3(.73,.79,.78),turf,glade);
    float verge=smoothstep(horizon-.010,horizon+.078,q.y);
    paint=mix(paint,turf,verge);

    // Narrow brooks below the raised, fenced parts of the walk. Dry garden
    // remains visible around both banks and beneath the question paths.
    float span=floor((wx-320.)/640.);
    float centre=640.+640.*span;
    float foot=488.+32.*sin((centre-320.)/245.)+10.*sin(centre/470.+1.3);
    float d=wy-foot;
    float mouth=wx-centre-27.*sin(d*.014)-.16*d;
    float channelWidth=19.+21.*smoothstep(-52.,123.,d)+3.*sin(d*.053);
    float water=(1.-smoothstep(channelWidth-2.,channelWidth+3.,abs(mouth)))*
        smoothstep(-160.,-98.,d)*(1.-smoothstep(122.,178.,d))*
        step(0.,span)*(1.-step(1.5,mod(span,3.)))*(1.-focus);
    float eddies=pow(max(0.,sin(d*.54-t*2.7+sin(mouth*.24)*1.6)),9.)
        *smoothstep(.28,.80,noise(vec2(mouth*.14,d*.031+t*.27)));
    vec3 brook=mix(vec3(.26,.55,.57),vec3(.47,.71,.67),noise(vec2(wx*.018,wy*.064+t*.22)));
    paint=mix(paint,brook+eddies*vec3(.16,.18,.11),water*.9);
    // A broad golden key and two narrow shafts from the canopy. Only the
    // light intensity changes with the scene, never the positions of landmarks.
    float ray=p.x+p.y*.27;
    float openings=bell(ray-.92,.00076)+.56*bell(ray-1.026,.00048);
    float shafts=openings*bell(p.y-.43,.25)*(1.-verge*.84)*(1.-focus*.24);
    float sun=bell(p.x+p.y*.19-.87,.040)*bell(p.y-.26,.32);
    float edge=1.-smoothstep(.25,.87,length((q-vec2(.59,.43))*vec2(.99,.83)));
    vec3 twilight=paint*vec3(.63,.68,.94)+vec3(.092,.048,.077);
    paint=mix(paint,twilight,dusk*.53);
    paint*=.80+edge*.20;
    paint+=vec3(.15,.093,.028)*sun;
    paint+=vec3(.16,.109,.049)*shafts*(.76+.24*noise(vec2(t*.36,2.1)));
    paint+=vec3(.16,.117,.052)*spray*uWeather.z;
    paint=mix(paint,paint*vec3(.93,.94,.98),focus*.57);
    finalColor=vec4(paint,1.);
}`;

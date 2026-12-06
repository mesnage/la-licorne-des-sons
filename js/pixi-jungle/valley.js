/* A single WebGL pass samples the original gouache panorama in painting coordinates.
 * Only the painted lips of the falls move. The river reflects the same cliff and
 * sky, so both banks keep their colour as the light moves into evening. */
export const vertex = `
in vec2 aPosition;
out vec2 vScreen;
void main() {
    vScreen = aPosition;
    gl_Position = vec4(aPosition * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}`;

export const fragment = `
precision highp float;
in vec2 vScreen;
out vec4 finalColor;
uniform sampler2D uPainting;
uniform vec2 uHorn;
uniform vec2 uSize;
uniform vec4 uCamera; // scroll, world units per CSS pixel, top of world, lens
uniform vec4 uWeather; // seconds, dusk, celebration, question focus
float mirror(float x) { return 1. - abs(mod(x, 2.) - 1.); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f *= f * (3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float waterfall(vec2 p, vec2 lip, vec2 foot, float width) {
    float h = (p.y-lip.y)/(foot.y-lip.y);
    float x = mix(lip.x, foot.x, clamp(h,0.,1.));
    return (1.-smoothstep(width*.65,width,abs(p.x-x))) *
           smoothstep(-.02,.08,h)*(1.-smoothstep(.85,1.05,h));
}
void main() {
    float time=uWeather.x, dusk=uWeather.y, focus=uWeather.w;
    vec2 q=(vScreen-vec2(.52,.56))/uCamera.w+vec2(.52,.56);
    float span=clamp(uSize.x/uSize.y*.387,.21,1.16);
    float z=smoothstep(.31,.98,q.y);
    float pan=uCamera.x*.000038+.048*sin(uCamera.x*.0012)*z*z;
    vec2 p=vec2(mirror(.58+(q.x-.5)*span+pan),clamp(q.y*.95+.017,0.,.999));
    float flow=waterfall(p,vec2(.678,.078),vec2(.663,.277),.029)
             + waterfall(p,vec2(.527,.218),vec2(.508,.327),.024)
             + waterfall(p,vec2(.332,.215),vec2(.323,.299),.009)
             + waterfall(p,vec2(.792,.174),vec2(.781,.298),.014);
    float cloud=(1.-smoothstep(.04,.19,p.y))*smoothstep(.14,.25,p.x)*(1.-smoothstep(.86,.95,p.x));
    float foliage=smoothstep(.28,.37,p.y)*(1.-smoothstep(.40,.44,p.y))+smoothstep(.67,.97,p.y);
    p.x+=.003*sin(time*.14+p.y*13.)*cloud + .0014*sin(time*1.25+p.x*28.)*foliage;
    p.y+=flow*(.005*sin(p.y*94.-time*6.+p.x*110.)+.002*sin(p.x*270.+time*2.));
    vec3 ink=texture(uPainting,p).rgb;
    // Vapour rolls across the foot of the tallest fall. At dusk light catches its rainbow.
    vec2 spray=(p-vec2(.665,.276))*vec2(15.,29.);
    float plume=exp(-dot(spray,spray)*2.)*noise(vec2(p.x*120.+time*.27,p.y*82.-time*.56));
    ink=mix(ink,vec3(.86,.95,.81),plume*.58);
    float arc=length((p-vec2(.643,.305))*vec2(1.,.51));
    vec3 bow=exp(-200000.*pow(abs(vec3(arc)-vec3(.076,.070,.064)),vec3(2.)));
    ink+=bow*(.038+dusk*.11)*(1.-smoothstep(.245,.31,p.y));

    ink+=vec3(.10,.15,.13)*flow*smoothstep(.56,1.,sin(p.y*150.-time*6.+p.x*150.)*.5+.5);

    // In the clearing the stream joins the falls, then bends under each playable crossing.
    float wx=vScreen.x*uSize.x*uCamera.y+uCamera.x;
    float wy=vScreen.y*uSize.y*uCamera.y+uCamera.z;
    float track=488.+62.*sin((wx-320.)/245.)+17.*sin(wx/470.+1.3);
    float trail=1.-smoothstep(20.,69.,abs(wy-track)+10.*sin(wx*.039)+5.*sin(wx*.127));
    ink=mix(ink,ink*vec3(1.05,.92,.79)+vec3(.095,.064,.016),trail*.86*(1.-focus));
    float segment=floor((wx-320.)/640.);
    float centre=640.+segment*640.;
    float path=488.+62.*sin((centre-320.)/245.)+17.*sin(centre/470.+1.3);
    float d=wy-path;
    float down=smoothstep(-195.,210.,d);
    float riverX=wx-centre-52.*sin(d*.008)-.18*d;
    float bank=mix(23.,108.,down)+5.*sin(d*.027)+3.*sin(d*.093);
    float channel=(1.-smoothstep(bank-3.,bank+3.,abs(riverX))) * step(0.,segment) * (1.-step(1.5,mod(segment,3.)));
    float shore=.426+.007*sin(p.x*26.)+.003*sin(p.x*74.);
    float lake=(1.-smoothstep(.014,.028,abs(p.y-shore-.020)));
    float stream=channel*smoothstep(shore+.009,shore+.032,p.y);
    float wet=max(lake,stream)*(1.-focus*stream);
    float ripple=noise(vec2(p.x*105.,p.y*550.-time*.72));
    vec2 reflection=vec2(mirror(p.x+.009*(ripple-.5)),clamp(shore-(p.y-shore)*.69,.035,.43));
    vec3 water=mix(texture(uPainting,reflection).rgb,vec3(.16,.53,.49),.73);
    float glint=smoothstep(.64,.86,ripple)*(.45+.55*sin(p.x*21.+time*.25));
    water+=vec3(.085,.105,.07)*glint;
    float foam=(1.-smoothstep(0.,3.8,abs(abs(riverX)-bank)))*stream;
    ink=mix(ink,water+foam*vec3(.16,.18,.11),wet*.94);

    float ray=q.x+.37*q.y+.015*sin(time*.23);
    float shafts=pow(max(0.,sin(ray*28.+sin(ray*12.)*2.)),4.)*.52+
                 pow(max(0.,sin(ray*56.+.6)),9.)*.23;
    float shadow=noise(vec2(ray*9.+time*.08,q.y*2.));
    float edge=clamp(length((vScreen-vec2(.57,.41))*vec2(1.25,.78)),0.,1.);
    vec3 day=ink*vec3(.91,.97,.94)+vec3(.066,.035,.002);
    day=mix(day,day*vec3(.65,.83,.88),edge*.56+shadow*.17);
    vec3 evening=ink*vec3(.33,.51,.69)+vec3(.07,.04,.098);
    evening+=vec3(.49,.19,.075)*(1.-smoothstep(.02,.62,distance(q,vec2(.66,.02))));
    vec3 color=mix(day,evening,dusk);
    float scatter=shafts*(1.-smoothstep(.15,.9,q.y))*(.5+.5*shadow);
    color+=vec3(.15,.12,.052)*scatter*(1.+dusk)+vec3(.008,.025,.025)*flow;
    color+=vec3(.047,.031,.009)*uWeather.z*(1.-edge);
    vec2 lamp=(vScreen-uHorn)*vec2(uSize.x/uSize.y,1.);
    color+=vec3(.18,.115,.033)*exp(-dot(lamp,lamp)*130.)*(.25+dusk)*(1.-focus);
    finalColor=vec4(color,1.);
}`;

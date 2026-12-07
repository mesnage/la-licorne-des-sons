/* The original gouache provides the islands, clouds, rocks and sand.
 * A colour mask combines with the painted shoreline to keep rock edges fixed. */
export const surf = `
precision highp float;
in vec2 vScreen;
out vec4 finalColor;
uniform sampler2D uPainting;
uniform vec2 uSize;
uniform vec4 uCamera;
uniform vec4 uWeather;

void main() {
    float t=uWeather.x, dusk=uWeather.y, focus=uWeather.w;
    vec2 q=(vScreen-vec2(.52,.56))/uCamera.w+vec2(.52,.56);
    float width=clamp(uSize.x/uSize.y*.37,.26,.91);
    float along=max(0.,uCamera.x);
    float shift=.11*along/(along+2600.);
    float depth=smoothstep(.22,.96,q.y);
    float aim=clamp(.49+shift*(.36+depth),.003+width*.5,.997-width*.5);
    vec2 p=vec2(aim+(q.x-.5)*width,
        clamp(q.y*.95+.013,.003,.997));
    float cloud=1.-smoothstep(.10,.18,p.y);
    vec3 painted=texture(uPainting,p).rgb;
    float sky=cloud*smoothstep(-.02,.08,painted.b-painted.r);
    p.x+=.004*sin(t*.17+p.y*27.)*sky;

    float grass=smoothstep(.68,.92,p.y)*smoothstep(.075,.21,painted.g-painted.b);
    p.x+=.006*sin(t*1.35+p.y*28.+p.x*14.)*grass;
    painted=texture(uPainting,p).rgb;

    float sea=smoothstep(.027,.17,painted.b-painted.r)*smoothstep(.177,.214,p.y)
        *(1.-smoothstep(.36,.43,p.y));
    vec2 ripple=vec2(.003*sin(t*1.3+p.y*170.),.008*sin(t*.95+p.x*35.+p.y*19.));
    vec3 current=texture(uPainting, p+ripple).rgb;
    float safeWater=smoothstep(0.,.09,current.b-current.r);
    vec3 ink=mix(painted,current,sea*safeWater*.85);
    float light=sin(p.x*135.+p.y*780.-t*3.)*sin(p.x*80.-p.y*385.+t*1.4);
    ink+=vec3(.16,.18,.13)*pow(max(light,0.),6.)*sea;
    float tide=.352+.015*sin(p.x*16.)+.016*sin(p.x*31.+t*.55);
    float wash=(1.-smoothstep(.003,.018,abs(p.y-tide)))*(.38+.62*sin(p.x*57.+t*.46)*sin(p.x*57.+t*.46));
    float sand=smoothstep(.07,.22,painted.r-painted.b);
    ink=mix(ink,vec3(.94,.97,.85),wash*sand*.43);

    // Every two out of three spans on the original route have a playable crossing.
    float wx=vScreen.x*uSize.x*uCamera.y+uCamera.x;
    float wy=vScreen.y*uSize.y*uCamera.y+uCamera.z;
    float segment=floor((wx-320.)/640.);
    float centre=640.+segment*640.;
    float path=488.+32.*sin((centre-320.)/245.)+10.*sin(centre/470.+1.3);
    float river=wx-centre-48.*sin((wy-path)*.009)-.12*(wy-path);
    float inlet=smoothstep(.35,.52,q.y)*(1.-smoothstep(.76,.97,q.y));
    float poolWidth=(24.+62.*smoothstep(-120.,170.,wy-path)+9.*sin(wy*.027))*inlet;
    float pool=(1.-smoothstep(poolWidth-3.,poolWidth+4.,abs(river)))*step(0.,segment)
        *(1.-step(1.5,mod(segment,3.)))*smoothstep(.33,.48,q.y)*(1.-focus)*(1.-smoothstep(.89,.97,q.y));
    vec3 poolInk=mix(vec3(.24,.62,.62),vec3(.52,.79,.72),.4+.25*sin(p.x*37.+p.y*11.));
    poolInk+=vec3(.22,.23,.17)*pow(max(light,0.),5.);
    float bank=(1.-smoothstep(0.,5.,abs(abs(river)-poolWidth)))*pool;
    ink=mix(ink,ink*vec3(.86,.74,.72),(1.-smoothstep(poolWidth+2.,poolWidth+18.,abs(river)))*pool*.5);
    ink=mix(ink,poolInk, pool*.84);
    ink=mix(ink,vec3(.96,.92,.72),bank*.57);

    float reach=1.-smoothstep(.02,.72,length((q-vec2(.67,.14))*vec2(.9,1.3)));
    vec3 sunset=ink*vec3(.76,.67,.85)+vec3(.083,.013,.047);
    sunset+=reach*vec3(.26,.12,.038);
    vec3 color=mix(ink*vec3(1.,.98,.96),sunset,dusk);
    float shade=1.-smoothstep(0.,.83,length((vScreen-vec2(.56,.38))*vec2(.94,1.)));
    color*=.81+.19*shade;
    color+=sea*(reach*.06+uWeather.z*.11)*vec3(1.,.8,.51);
    finalColor=vec4(color,1.);
}`;

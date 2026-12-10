// The sky and the walking surface sample the same angular gaps in the cloud cover.
export const lighting = `
uniform vec2 uSize;
uniform vec4 uCamera,uWeather;
uniform sampler2D uPainting;
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float night(){return smoothstep(.747,.951,uWeather.y);}
float dusk(){return smoothstep(.47,.725,uWeather.y)*(1.-smoothstep(.77,.94,uWeather.y));}
vec2 sun(){float d=uWeather.y;return vec2(.15+.73*d,.34-.28*sin(min(d/.72,1.)*3.14159)+.38*smoothstep(.70,.90,d));}
vec2 moon(){float rise=smoothstep(.75,1.,uWeather.y);return vec2(.27-.065*rise,.58-.408*rise);}
vec3 beamColor(){return mix(mix(vec3(1.,.89,.59),vec3(1.,.38,.16),dusk()),vec3(.62,.81,1.),night());}
float shafts(vec2 uv,vec2 origin,float phase){
 vec2 v=(uv-origin)*vec2(uSize.x/uSize.y,1.);
 float angle=atan(v.x,max(.014,v.y)),wind=uWeather.x*.066+phase;
 float gate=noise(vec2(angle*7.9+wind,1.8))*.64+noise(vec2(angle*20.-wind*.36,4.7))*.36;
 return smoothstep(.30,.74,gate)*smoothstep(-.005,.12,v.y)*exp(-length(v)*.75);
}
float illumination(vec2 uv){
 return shafts(uv,sun(),.6)*(1.-smoothstep(.74,.87,uWeather.y))+shafts(uv,moon(),8.)*night();
}
vec4 tile(vec2 uv,float id){
 if(any(lessThan(uv,vec2(0)))||any(greaterThan(uv,vec2(1))))return vec4(0);
 vec2 corner=vec2(mod(id,2.),floor(id*.5));
 return texture(uPainting,(corner+clamp(uv,.001,.999))/vec2(2.,3.));
}
// Preserve the painting's relief. Copper and moon-silver gather on high ridges,
// while the recesses retain their cool shadow even when a shaft crosses them.
vec3 relight(vec3 ink,float light){
 float value=dot(ink,vec3(.28,.55,.17)),ridge=smoothstep(.32,.97,value);
 vec3 noon=mix(ink*vec3(.75,.82,.98),ink*vec3(1.09,1.04,.98),ridge*.58+light*.40);
 vec3 evening=mix(vec3(.26,.17,.38),vec3(1.,.59,.41),ridge)*(.80+.23*value);
 vec3 silver=mix(vec3(.13,.16,.34),vec3(.62,.73,.92),ridge)*(.82+.18*value);
 vec3 outInk=mix(mix(noon,evening,dusk()*.91),silver,night()*(1.-uWeather.w*.24));
 return outInk+beamColor()*light*(.07+.23*ridge)+.045*uWeather.z*ridge;
}
`;

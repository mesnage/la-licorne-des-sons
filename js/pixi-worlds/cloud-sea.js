// The sun and castle are fixed points in the original panorama. Only the
// cloud deck between the island and the foreground samples the moving plate.
export const paintedCloudDeck = `
  float bank=smoothstep(.35,.47,p.y)*(1.-smoothstep(.59,.65,p.y));
  float island=bell(p.x-.625,.012)*(1.-smoothstep(.36,.51,p.y));
  float clearEdge=smoothstep(.10,.19,p.x)*(1.-smoothstep(.82,.92,p.x));
  float shifted=mirror(p.x-t*.0045-cloudDrift*.64);
  vec3 drifting=texture(uPainting,vec2(shifted,p.y)).rgb;
  ink=mix(ink,drifting,bank*(1.-island)*clearEdge*.93);
`;

export const sunlight = `
  // Project each pixel back towards a narrow bank crossing the sun. Gaps in
  // that bank send diverging beams into the atmosphere below the aperture.
  vec2 sun=vec2(.5+(.249-aim)/uPlate.y,.257*horizon/uCrop.x);
  vec2 ray=(q-sun)*vec2(uSize.x/uSize.y,1.);
  float radius=length(ray);
  float angle=atan(ray.x,max(.0001,ray.y));
  float aperture=angle*5.7-t*.19;
  float breaks=noise(vec2(aperture,1.4))*.70+noise(vec2(aperture*2.7+.17*t,6.1))*.30;
  float lanes=smoothstep(.32,.68,breaks);
  float fan=smoothstep(-.77,-.48,angle)*(1.-smoothstep(1.23,1.53,angle))*smoothstep(-.012,.05,ray.y);
  float mist=.67+.33*noise(vec2(q.x*6.-t*.07,q.y*9.));
  float distanceFade=exp(-radius*1.6)*(1.-smoothstep(.56,.95,q.y));
  float shaft=lanes*fan*mist*distanceFade*(1.-.40*focus);
  vec3 shadow=vec3(.86,.87,.97);
  ink*=mix(shadow,vec3(1.),.36+.64*lanes);
  ink=mix(ink,vec3(1.,.945,.755),shaft*.47);
  float halo=exp(-radius*17.)*(.75+.25*noise(vec2(t*.28,2.1)));
  ink+=halo*vec3(.27,.18,.074);
`;

export function createCloudBanks(stage){
  // The small tower and long bank are cut directly from the sky painting.
  // Each plane wraps offscreen, so crossing the seam cannot pop into view.
  const planes=[
    {depth:.10, speed:.012, width:.29, y:.33, opacity:.72, offset:.29, texture:0},
    {depth:.19, speed:.020, width:.47, y:.445, opacity:.82, offset:.75, texture:1},
    {depth:.43, speed:.032, width:.55, y:.52, opacity:.78, offset:.11, texture:1},
    {depth:1.13, speed:.011, width:.77, y:1.14, opacity:.91, offset:.78, texture:1}
  ];
  const banks=planes.map(plane=>stage.sprite(stage.textures[plane.texture],.5,1));
  return (time,scroll,unit,w,h,focus)=>{
    for(const [i,plane] of planes.entries()){
      const sprite=banks[i], width=Math.max(w,h*.95)*plane.width;
      const span=w+width+4;
      const u=plane.offset+(time*plane.speed*Math.min(w,h)-scroll*plane.depth/unit)/span;
      sprite.width=width;
      sprite.height=width*stage.textures[plane.texture].height/stage.textures[plane.texture].width;
      sprite.position.set((u-Math.floor(u))*span-width*.5-2,h*plane.y);
      sprite.alpha=plane.opacity*(1-.23*focus);
    }
  };
}

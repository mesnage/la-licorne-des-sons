// The same surface is used by the wafer shader and by all three walking rigs.
const y=x=>497+17*Math.sin(x/210);
export const route={
  y,at:()=>null,crossings:[],hop:()=>0,
  footOffset(wx,dx,angle,scale){
    const c=Math.cos(angle),s=Math.sin(angle),along=scale*dx;
    let down=0;
    for(let i=0;i<3;i++)down=(y(wx+c*along-s*down)-y(wx)-s*along)/c;
    return down/scale;
  }
};

// Distance, in local biscuit units, drives both legs. While a foot carries
// weight, its horizontal velocity exactly cancels the centre's translation.
export function foot(distance,side){
  const stride=54,stance=.58;
  const phase=((distance/stride+(side<0?.5:0))%1+1)%1;
  const lift=Math.max(0,(phase-stance)/(1-stance));
  const reach=phase<stance?stance/2-phase:stance*(lift*lift*(3-2*lift)-.5);
  return {x:side*16+stride*reach,lift:12*Math.sin(Math.PI*lift)**2};
}

export function stroll(clock,size){
  // Reverse at double support, with both feet on the ground.
  const scale=size/134,distance=108*(1-Math.cos(clock*.82));
  return {dx:(distance-108)*scale,distance};
}

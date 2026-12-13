// Both the upper limb and the walking rig use the same arch between trunks.
export const trunkPitch=1290,trunkOrigin=-118;
const bend=2*Math.PI/trunkPitch;
function y(x){
  const phase=(x-trunkOrigin)*bend;
  return 482-28*Math.cos(phase)+11*Math.sin(2*phase)+9*Math.sin(x/427);
}
export const route={
  y,at:()=>null,crossings:[],hop:()=>0,
  // Intersect a leg in the pitched body frame with the curved moss surface.
  footOffset(wx,dx,angle,scale){
    const c=Math.cos(angle),s=Math.sin(angle),along=dx*scale;
    let down=0;
    for(let i=0;i<4;i++)down=(y(wx+along*c-down*s)-y(wx)-along*s)/c;
    return down/scale;
  }
};

// Fixed coordinates on the dollhouse set, in the walking rig's world units.
// The camera trucks parallel to the back wall. Painted perspective supplies
// depth; everything resting in the room receives the same camera translation.
export const roomLayout=Object.freeze({
  skirting:292,rail:361,runnerBack:415,runnerFront:612,panelWidth:1710,panelOffset:515
});
export const screenX=(x,{scroll,unit})=>(x-scroll)/unit;
export const screenY=(y,{top,unit})=>(y-top)/unit;

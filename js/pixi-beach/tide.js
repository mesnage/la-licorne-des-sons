// The same advancing edge drives both the surf shader and the walking rig.
// Distances here are in route units, positive towards the dry beach.
const constants={mean:-35,surge:62,speed:.91,oblique:.0042};
const {mean,surge,speed,oblique}=constants;
export const shoreBase=ground=>487+(ground-487)*.40;
export function tideReach(x,t){
  const phase=t*speed-x*oblique+.46*Math.sin(x*.0067)+.30*Math.sin(t*.38-x*.0015);
  return mean+surge*Math.sin(phase+.32*Math.sin(phase))+7*Math.sin(x*.028+t*.39)+3*Math.sin(x*.077-t*.71);
}
export const tideGLSL=`
float tideReach(float x,float t){
  float phase=t*${speed}-x*${oblique}+.46*sin(x*.0067)+.30*sin(t*.38-x*.0015);
  return ${mean}.+${surge}.*sin(phase+.32*sin(phase))+7.*sin(x*.028+t*.39)+3.*sin(x*.077-t*.71);
}`;

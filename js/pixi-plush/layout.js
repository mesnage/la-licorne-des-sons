// Floor depth is measured from the skirting board (0) to the camera (1).
// At these contact lines the floor shader and sprite roots use identical projections.
export const roomDepth=Object.freeze({
  wall:.105,rail:.36,rug:1,front:1.24,
  wallLine:.025,railLine:.135,rugLine:.25,frontLine:.965
});
export function floorY(shore,h,line){return h*(shore+(1-shore)*line);}
export function projectedX(station,depth,scroll,unit,w){
  return w*.5+(station-(scroll+w*unit*.5)*depth)/unit;
}

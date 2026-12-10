import {shoreBase,tideReach} from './tide.js';

// Walk through the rig's local transforms only. This includes the planted
// stride, slope, turns and jumps without forcing a browser layout per hoof.
function through(point,group){
 const list=group.transform.baseVal;
 for(let i=list.numberOfItems-1;i>=0;i--)point=point.matrixTransform(list.getItem(i).matrix);
 return point;
}

export function shoreHooves(el,uni,route,ripples,reduced){
 const marks=Object.values(uni.legs).map(({l,x})=>{
   const g=el('g',{'data-surf-contact':'','pointer-events':'none',opacity:0},l);
   el('path',{d:`M${x-8.6} -4Q${x-2} -1.5 ${x+8.8} -4L${x+8} -1Q${x} 3 ${x-8.3} -.8Z`,fill:'#a6d9d7'},g);
   el('path',{d:`M${x-14} -1Q${x-9} 1.8 ${x-2} 1.9M${x+1} 2Q${x+11} 2.4 ${x+14} -.6`,fill:'none',stroke:'#f5fcf1','stroke-linecap':'round','stroke-width':1.45},g);
   return {g,l,sole:new window.DOMPoint(x,0),submerged:false};
 });
 let cursor=0;
 return (time,focus,night)=>{
   for(const mark of marks){
     const {g,l,sole}=mark;
     if(focus>.02){mark.submerged=false;g.setAttribute('opacity','0');continue;}
     const foot=through(through(through(sole,l),uni.b),uni.g);
     const ground=route.y(foot.x),depth=tideReach(foot.x,time)-(foot.y-shoreBase(ground));
     const grounded=Math.max(0,Math.min(1,1-(ground-foot.y-2)/8));
     const wet=Math.max(0,Math.min(1,depth/7));
     // Leave the first widening ripple on the sand when a hoof plants or the
     // incoming wash reaches it. The next stride can move away from the ring.
     if(!mark.submerged && grounded*wet>.50){
       mark.submerged=true;
       if(!reduced){ripples.set([foot.x,foot.y,time,.76],cursor*4);cursor=(cursor+1)%4;}
     }else if(grounded*wet<.10)mark.submerged=false;
     g.setAttribute('opacity',(wet*grounded*(.83-.17*night)).toFixed(2));
   }
 };
}

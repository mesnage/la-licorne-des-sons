/** Gentle acceleration, steady middle pace, gentle stop (continuous velocity). */
export function travelEase(t){
  t=Math.max(0,Math.min(1,t));const ramp=.18,v=1/(1-ramp);
  const start=u=>v*(u/2-ramp*Math.sin(Math.PI*u/ramp)/(2*Math.PI));
  return t<ramp?start(t):t>1-ramp?1-start(1-t):v*(t-ramp/2);
}
/** Scene-clock journey shared by workshops and reading units; no wall-clock timers. */
export function createJourney({start=320,end=4420,step=0,reduced=false}={}){
  let total=20,count=0,x=start,paused=false,move=null;
  const clamp=n=>Math.max(0,Math.min(total,n));
  const point=n=>start+(step ? step*total : end-start)*clamp(n)/total;
  function cancel(){if(move){const pending=move;move=null;pending.resolve(false);}}
  return {
    reset(length,at=0){cancel();total=Math.max(1,length);count=clamp(at);x=point(count);},
    moveTo(at,{returning=false,gentle=false,reward=false,comic=false}={}){
      cancel();at=clamp(at);
      const duration = reduced ? .01 : returning ? 2.2
        : reward ? (comic ? 6 : 4.5)
        : step ? 2.6 : gentle ? .65 : 1.8;
      return new Promise(resolve=>{move={from:x,to:point(at),count:at,elapsed:0,duration,returning,resolve};});
    },
    update(dt){
      if(paused||!move)return false;
      const m=move;m.elapsed+=Math.max(0,dt);const t=Math.min(1,m.elapsed/m.duration),e=travelEase(t);
      x=m.from+(m.to-m.from)*e;
      if(t===1){count=m.count;move=null;m.resolve(true);return true;}
      return false;
    },
    positionAt:point,
    setPaused(value){paused=!!value;},
    cancel,
    state(){return {total,count,x,moving:!!move,returning:!!move?.returning,paused};}
  };
}

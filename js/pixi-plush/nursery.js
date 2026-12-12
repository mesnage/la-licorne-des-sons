import {roomLayout,screenX,screenY} from './layout.js';

export function hangingMobiles(stage,texture){
  const pendants=[.32,1.66].map(phase=>({phase,s:stage.sprite(texture,.5,0)}));
  return scene=>{
    const {w,scroll,unit,time,tint,focus}=scene;
    const period=2*roomLayout.panelWidth,center=scroll+w*unit*.5;
    for(const {phase,s} of pendants){
      const base=phase*roomLayout.panelWidth-roomLayout.panelOffset;
      const x=base+period*Math.round((center-base)/period);
      s.height=(phase<1?147:122)/unit;s.width=s.height*texture.width/texture.height;
      s.position.set(screenX(x,scene),screenY(Math.min(-49,scene.top-10),scene));
      s.rotation=.034*Math.sin(time*.80+phase)+.013*Math.sin(time*.49+phase);
      s.visible=s.x> -s.width&&s.x<w+s.width;s.tint=tint;s.alpha=1-.70*focus;
    }
  };
}

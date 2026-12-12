import {screenX,screenY} from './layout.js';

// The cord hangs from the picture rail. Lights chase each other around
// the room after a correct answer, then settle back to a steady glow.
export function fairyLights(stage,glow){
  const pitch=405,count=9;
  const drop=u=>44*4*u*(1-u);
  const swag=stage.brush(pitch*2,146,c=>{
    c.scale(2,2);
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(pitch*.5,88,pitch,0);
    c.lineWidth=2.3;c.strokeStyle='#72452e';c.stroke();
    c.strokeStyle='#efbf7d';c.lineWidth=.85;c.stroke();
    for(let i=0;i<count;i++){
      const u=(i+.5)/count;
      c.save();c.translate(pitch*u,drop(u));
      c.fillStyle='#774729';c.fillRect(-2,0,4,7);
      c.fillStyle='#e7ae56';c.fillRect(-3,4,6,2);
      c.translate(0,11);
      c.fillStyle=['#ffc962','#f59279','#8ecdc4'][i%3];
      c.beginPath();
      if(i%3===0){
        for(let j=0;j<10;j++){
          const r=j%2?4:9;
          c.lineTo(Math.sin(j*Math.PI/5)*r,-Math.cos(j*Math.PI/5)*r);
        }
      }else c.ellipse(0,0,4.4,6,0,0,Math.PI*2);
      c.closePath();c.fill();c.strokeStyle='#90502a';c.stroke();
      c.fillStyle='#ffedb7';c.beginPath();c.arc(-1,-1,2,0,Math.PI*2);c.fill();
      c.restore();
    }
  });
  const spans=Array.from({length:9},()=>({
    cord:stage.sprite(swag,0,0),lights:Array.from({length:count},()=>stage.sprite(glow,.5,.5))
  }));
  return scene=>{
    const {w,scroll,unit,time,night,flash,focus,reduced}=scene;
    const start=Math.floor(scroll/pitch);
    spans.forEach(({cord,lights},index)=>{
      const x=(start+index)*pitch;
      cord.visible=x<scroll+w*unit&&focus<.99;
      cord.position.set(screenX(x,scene),screenY(-14,scene));
      cord.scale.set(.5/unit);cord.alpha=.94*(1-focus);
      lights.forEach((lamp,i)=>{
        lamp.visible=cord.visible;
        if(!lamp.visible)return;
        const u=(i+.5)/count;
        const pulse=reduced?0:Math.pow(.5+.5*Math.cos(time*3-i*2.094),3);
        lamp.position.set(screenX(x+pitch*u,scene),screenY(drop(u)-3,scene));
        lamp.width=lamp.height=(19+night*27+flash*18)/unit;
        lamp.alpha=(.16+night*(.60+.21*pulse)+flash*pulse*.60)*(1-focus);
      });
    });
  };
}

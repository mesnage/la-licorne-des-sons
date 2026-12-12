import {firstHalt,spacing,bankY,perchX,perchY} from './bridges.js';

// Split the portrait at the feather collar. The overlapping neck lets the
// bird look down at the walkers without rotating either claw off the timber.
const feet=[.46,.763],neck=[.437,.334];
export function hornbills(stage,portrait,reduced){
  const {width,height}=portrait;
  const plumage=portrait.source.resource;
  function cut(start,end){
    const part=stage.brush(width,height,c=>{
      const y=Math.floor(start*height),h=Math.ceil((end-start)*height);
      c.drawImage(plumage,0,y,width,h,0,y,width,h);
    });
    part.source.autoGenerateMipmaps=true;
    part.source.style.mipmapFilter='linear';
    return part;
  }
  const body=cut(.316,1),head=cut(0,.353);
  const birds=Array.from({length:8},()=>({
    trunk:stage.sprite(body,...feet),face:stage.sprite(head,...neck)
  }));
  let targets=[],reply=null;
  function draw({w,scroll,unit,top,time,tint,focus,flash},hero){
    targets=[];
    const first=Math.floor((scroll-firstHalt)/spacing);
    birds.forEach(({trunk,face},j)=>{
      const id=first+j,wx=firstHalt+id*spacing+perchX;
      const x=(wx-scroll)/unit,y=(bankY(id)+perchY-top)/unit;
      const h=(81+4*Math.sin(id*2.7))/unit,b=h*width/height;
      trunk.visible=face.visible=id>=0&&x>-b&&x<w+b&&focus<.995;
      if(!trunk.visible)return;
      const phase=time*1.93+id*4.3;
      const attention=Math.max(0,1-Math.abs(wx-hero.x)/287);
      const nod=reply===id||reply===null?Math.sin(flash*Math.PI*2)*flash:0;
      const breath=reduced?1:1+.009*Math.sin(phase)-.034*nod;
      trunk.position.set(x,y);trunk.scale.set(b/width,h*breath/height);
      face.position.set(x+(neck[0]-feet[0])*b,y+(neck[1]-feet[1])*h*breath);
      face.scale.set(b/width,h/height);
      face.rotation=reduced?0:.056*Math.sin(phase*.56)-.16*attention+.34*nod;
      trunk.alpha=face.alpha=1-focus;trunk.tint=face.tint=tint;
      if(focus<.2&&x>b*.42&&x<w-b*.45)
        targets.push({x:x-b*feet[0],y:y-h*feet[1],width:b,height:h*.79,species:'hornbill',id});
    });
  }
  return {draw,targets:()=>targets,answer(id){reply=id;}};
}

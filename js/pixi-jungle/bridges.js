// The same curve is sampled for the woven handrails, painted planks and both walkers.
export const firstHalt=320,spacing=640,abutment=166;
const levels=[470,447,483,456],sags=[29,33,31,34];
const variant=i=>((i%levels.length)+levels.length)%levels.length;
export const bankY=i=>levels[variant(i)];
const span=spacing-2*abutment;
function localY(i,x){
  const u=Math.max(0,Math.min(1,(x-abutment)/span));
  const eased=u*u*(3-2*u);
  return bankY(i)+(bankY(i+1)-bankY(i))*eased+sags[variant(i)]*Math.sin(Math.PI*u)**2;
}
export const route={
  y(wx){const i=Math.floor((wx-firstHalt)/spacing);return localY(i,wx-firstHalt-i*spacing);},
  // Sample the plank below each planted hoof. On the curved section a
  // straight tangent through the belly can miss the deck by several pixels.
  footOffset(wx,dx,angle,scale){
    const c=Math.cos(angle),s=Math.sin(angle);
    const y=route.y(wx),local=dx*scale;
    let offset=0;
    for(let i=0;i<2;i++){
      const deck=route.y(wx+local*c-offset*s);
      offset=(deck-y-local*s)/c;
    }
    return offset/scale;
  },
  at(wx){const x=((wx-firstHalt)%spacing+spacing)%spacing;return x>abutment&&x<spacing-abutment?{kind:'rope'}:null;}
};
// The rear post and its cap carry both the handrail and the hornbill.
export const perchX=abutment-8,perchY=-109;
const top=316,height=290;
function paintSpan(c,i,front,grain){
  const density=2;c.scale(density,density);c.translate(0,-top);
  const y=x=>localY(i,x);
  function stroke(points,ink,width,dash=[]){
    c.beginPath();points.forEach(([x,yy],j)=>j?c.lineTo(x,yy):c.moveTo(x,yy));
    c.strokeStyle=ink;c.lineWidth=width;c.setLineDash(dash);c.lineJoin='round';c.lineCap='round';c.stroke();c.setLineDash([]);
  }
  function rope(points,thickness){
    stroke(points,'#523c32',thickness+1.6);stroke(points,'#bd935e',thickness);
    stroke(points,'#f3d9a1',thickness*.46,[2.1,3.8]);
  }
  const along=(x0,x1,offset,sag=0)=>Array.from({length:19},(_,j)=>{
    const u=j/18,x=x0+(x1-x0)*u;return [x,y(x)+offset+sag*Math.sin(Math.PI*u)];
  });
  const from=perchX,to=spacing-perchX,sections=6,edge=front?34:-25;
  if(!front){
    for(const x of [from,to]){
      c.save();c.translate(x+5,y(x)+8);c.scale(1,.54);
      const shade=c.createRadialGradient(0,0,2,0,0,54);
      shade.addColorStop(0,'#2d2014aa');shade.addColorStop(1,'#2d201400');
      c.fillStyle=shade;c.fillRect(-54,-54,108,108);c.restore();
    }
    rope(along(from,to,36),7);
    for(let n=0;n<18;n++){
      const left=from+(to-from)*n/18,right=from+(to-from)*(n+1)/18-.9;
      const v=.5+.5*Math.sin(n*17.81+i*2.7),lean=10+3.1*v;
      const corners=[[left,y(left)-26],[right,y(right)-27],[right+lean,y(right)+32+v*3],[left+lean,y(left)+34]];
      const fill=(pts,color)=>{c.fillStyle=color;c.beginPath();pts.forEach(([x,yy],j)=>j?c.lineTo(x,yy):c.moveTo(x,yy));c.closePath();c.fill();};
      fill([corners[3],corners[2],[right+lean,y(right)+42],[left+lean,y(left)+43]],'#725037');
      const grad=c.createLinearGradient(0,y(left)-26,0,y(left)+34);
      grad.addColorStop(0,['#ba9765','#b3895b','#c7a773'][n%3]);grad.addColorStop(.64,['#deb883','#cfa873','#e4c08a'][n%3]);grad.addColorStop(1,'#c09866');
      fill(corners,grad);
      c.save();c.clip();c.globalAlpha=.76;
      const sx=(n*31+i*81)%(grain.width-40),sy=(n*47+i*93)%(grain.height-156);
      c.transform(1,(y(right)-y(left))/(right-left),lean/60,1,left,y(left)-27);
      c.drawImage(grain,sx,sy,38,148,-1,0,right-left+2,62);c.restore();

      for(let j=0;j<4;j++){
        const xx=left+2.5+j*3.1,yy=y(xx),a=(n*31+j*19)%28;
        stroke([[xx,yy-21+a],[xx+1.8,yy-7+a],[xx+lean*.7,yy+7+a]],j%2?'#88593459':'#ffe3ab85',.75);
      }
      stroke([corners[0],corners[1]],'#efd2a0',1.25);
      if(n%2===0)for(const dy of [-19,27]){c.beginPath();c.ellipse((left+right)*.5+lean*.5,y(left)+dy,1.3,1,.1,0,Math.PI*2);c.fillStyle='#755b43';c.fill();}
    }
  }
  const postH=front?55:71;
  for(let n=0;n<=sections;n++){
    const x=from+(to-from)*n/sections+(front?11:0),yy=y(x)+edge;
    if(n===0||n===sections){
      const cap=front?yy-postH-9:yy-edge+perchY;
      const foot=yy+(front?11:5);
      stroke([[x,foot],[x,cap+3]],'#543723',12);
      stroke([[x-1,foot-1],[x-1,cap+3]],'#92633b',8);
      stroke([[x-3,foot-4],[x-3,cap+3]],'#d79e60',2);
      for(const lift of [5,8,11])stroke([[x-6,foot-lift],[x+5,foot-lift+2]],'#d4ae73',2.4);
      if(!front){
        stroke([[x-13,cap+3],[x+13,cap+3]],'#573727',8);
        stroke([[x-13,cap+2],[x+13,cap+2]],'#dfb779',3);
        stroke([[x-10,cap+1],[x+8,cap+1]],'#9ba44d',2);
      }
    }else{
      rope([[x,yy+2],[x-1,yy-postH]],2.2);
    }
    if(n<sections){
      const next=x+(to-from)/sections;
      rope(along(x,next,edge-postH,7),front?3.5:4.5);
      if(!front)rope([[x,yy-15],[next,y(next)+edge-postH+2]],1.9);
    }
    for(let j=0;j<3;j++)stroke([[x-4,yy-postH+j*2-2],[x+3,yy-postH+j*2]],'#f2cf90',1.8);
  }
}

export function crossings(stage,wood){
  const grain=wood.source.resource;
  const paintings=levels.map((_,i)=>({
    deck:stage.brush(spacing*2,height*2,c=>paintSpan(c,i,false,grain)),
    rail:stage.brush(spacing*2,height*2,c=>paintSpan(c,i,true,grain)).source.resource.toDataURL()
  }));
  const items=Array.from({length:8},()=>({deck:stage.sprite(paintings[0].deck,0,0),rail:null,id:null}));
  let railGroup;
  return {
    mount(el,uni){
      railGroup=el('g',{'pointer-events':'none','aria-hidden':'true'},uni.g.parentNode.parentNode);
      for(const item of items)item.rail=el('image',{width:spacing,height,preserveAspectRatio:'none'},railGroup);
    },
    draw({scroll,unit,w,top:camTop,focus,tint,night}){
      const start=Math.floor((scroll-firstHalt)/spacing);
      if(railGroup){
        railGroup.setAttribute('opacity',String(1-focus));
        railGroup.style.filter=night>.015?'brightness('+(1-.53*night).toFixed(2)+')':'';
      }
      items.forEach((item,j)=>{
        const id=start+j,x=firstHalt+id*spacing,visible=x<=scroll+w*unit&&focus<.995;
        item.deck.visible=visible;
        if(item.rail)item.rail.style.display=visible?'':'none';
        if(!visible)return;
        const art=paintings[variant(id)];
        item.deck.texture=art.deck;item.deck.width=spacing/unit;item.deck.height=height/unit;
        item.deck.position.set((x-scroll)/unit,(top-camTop)/unit);item.deck.alpha=1-focus;item.deck.tint=tint;
        if(item.rail&&item.id!==id){
          item.rail.setAttribute('href',art.rail);item.rail.setAttribute('x',x);
          item.rail.setAttribute('y',top);item.id=id;
        }
      });
    },destroy(){railGroup?.remove();}
  };
}

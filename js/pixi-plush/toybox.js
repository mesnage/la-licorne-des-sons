import {roomLayout,screenX,screenY} from './layout.js';

// The transparent gutters separate the twelve painted toys in toybox.webp.
const frames={
  elephant:[20,13,330,345],giraffe:[407,8,276,347],fox:[732,6,311,349],doll:[1096,8,337,353],
  plane:[8,396,349,295],ball:[395,388,294,303],top:[768,372,270,335],robot:[1133,365,266,338],
  castle:[23,720,317,345],hamper:[363,733,356,332],drum:[753,740,299,320],rings:[1118,721,297,350]
};
export function unpack(stage,atlas){
  return Object.fromEntries(Object.entries(frames).map(([name,[x,y,w,h]])=>{
    const texture=stage.brush(w,h,c=>c.drawImage(atlas.source.resource,x,y,w,h,0,0,w,h));
    texture.source.autoGenerateMipmaps=true;
    texture.source.style.mipmapFilter='linear';
    return [name,texture];
  }));
}

export function playtime(stage,reduced){
  let targets=[],scene,burst;
  const star=stage.brush(32,32,c=>{
    c.fillStyle='#ffed9a';c.strokeStyle='#c37d28';c.lineWidth=1.5;
    c.translate(16,16);c.beginPath();
    for(let i=0;i<10;i++){
      const r=i%2?7:15;
      c.lineTo(Math.sin(i*Math.PI/5)*r,-Math.cos(i*Math.PI/5)*r);
    }
    c.closePath();c.fill();c.stroke();
  });
  const sparks=Array.from({length:reduced?0:11},()=>stage.sprite(star,.5,.5));
  function twinkle(){
    for(const [i,s] of sparks.entries()){
      const age=scene.time-(burst?.start??-1);
      s.visible=age<.85&&scene.focus<.3;
      if(!s.visible)continue;
      const speed=105+(i*47)%120,angle=(i/10-.5)*2.65;
      s.position.set(screenX(burst.x+age*Math.sin(angle)*speed,scene),
        screenY(burst.y-age*speed*Math.cos(angle)+age*age*176,scene));
      s.rotation=i+age*4;s.scale.set((.31+.15*(i%3))*(1-age/.85)/scene.unit);
      s.alpha=1-age/.85;
    }
  }
  const impulses=new Map();
  function begin(frame){
    scene=frame;targets=[];
    for(const [key,value] of impulses){
      const remaining=value-frame.dt*.58;
      if(remaining>0)impulses.set(key,remaining);
      else impulses.delete(key);
    }
  }
  function play(name,x,y,width,height,home=x){
    const key=name+':'+home;
    if(scene.focus<.15&&x+width/2>scene.scroll&&x-width/2<scene.scroll+scene.w*scene.unit)
      targets.push({key,name,x,y,width,height});
    return reduced?0:Math.max(scene.flash,impulses.get(key)??0);
  }
  function poke(px,py){
    const x=scene.scroll+px*scene.unit,y=scene.top+py*scene.unit;
    for(let i=targets.length-1;i>=0;i--){
      const t=targets[i];
      if(Math.abs(x-t.x)>t.width*.5||Math.abs(y-t.y)>t.height*.5)continue;
      if(!reduced){impulses.set(t.key,1);burst={x,y,start:scene.time};}
      return t.name;
    }
    return null;
  }
  return {begin,play,poke,twinkle};
}

export function windowToys(stage,art,shadow){
  const period=2*roomLayout.panelWidth;
  const placements=[
    ['elephant',176,208,91],['rings',231,208,57],['doll',496,209,94],
    ['fox',1680,158,71],['giraffe',1774,158,91],
    ['castle',2088,308,140],['elephant',1996,316,72],['robot',2180,312,87],
    ['shelf',1156,303,262],['basket',1011,318,101],['fox',1315,311,101],['rings',1386,322,59],
    ['fox',-144,314,93],['drum',-67,315,65]
  ];
  const pieces=placements.map(([name,home,y,h])=>({
    name,home,y,h,shade:stage.sprite(shadow,.5,.5),toy:stage.sprite(art[name],.5,.99)
  }));
  return (scene,play)=>{
    const {w,unit,scroll,time,tint,focus,reduced}=scene;
    for(const {name,home,y,h,shade,toy} of pieces){
      const x=home+period*Math.round((scroll+w*unit*.5-home)/period);
      const width=h*toy.texture.width/toy.texture.height;
      toy.visible=shade.visible=x>scroll-width&&x<scroll+w*unit+width&&focus<.99;
      if(!toy.visible)continue;
      const boost=name==='shelf'||name==='basket'?0:play(name,x,y-h/2,width,h);
      const puppet=y===158;
      const beat=time*2.7+(name==='fox'?0:Math.PI);
      const nod=puppet?.16*Math.sin(beat):.018*Math.sin(time*1.35+home);
      const rigid=['castle','rings','drum','shelf','basket'].includes(name);
      const hello=boost*Math.sin(boost*Math.PI*4);
      const lean=reduced||rigid?0:nod+hello*.21;
      const left=name==='giraffe'||name==='doll';
      toy.scale.set((left?-1:1)*h/toy.texture.height/unit,h/toy.texture.height/unit);
      toy.position.set(screenX(x,scene),screenY(y,scene));
      toy.rotation=lean;toy.tint=tint;toy.alpha=1-focus;
      shade.position.set(toy.x,toy.y);shade.width=width*1.09/unit;shade.height=h*.15/unit;
      shade.alpha=.63*(1-focus);
    }
  };
}

// A hanging aeroplane swings on two cords. Its wooden propeller turns
// about a separate axle, accelerating on a tap.
export function aviator(stage,texture,glow){
  const cord=stage.brush(5,48,c=>{c.fillStyle='#774827';c.fillRect(1,0,3,48);});
  const blade=stage.brush(18,96,c=>{
    c.fillStyle='#88412c';c.beginPath();c.ellipse(9,48,8,47,0,0,Math.PI*2);c.fill();
    c.fillStyle='#ffe096';c.fillRect(5,7,8,10);c.fillRect(5,79,8,10);
    c.beginPath();c.arc(9,48,7,0,Math.PI*2);c.fill();
  });
  const planes=[0,1,2].map(()=>({
    cords:[stage.sprite(cord,.5,1),stage.sprite(cord,.5,1)],
    plane:stage.sprite(texture,.5,.5),prop:stage.sprite(blade,.5),light:stage.sprite(glow,.5,.5)
  }));
  let spin=0;
  return (scene,play)=>{
    const {w,unit,scroll,time,dt,top,focus,tint,reduced,night}=scene;

    const pitch=roomLayout.panelWidth;
    spin+=dt*12;
    planes.forEach(({cords,plane,prop,light},j)=>{
      const index=Math.floor((scroll-360)/pitch)+j;
      const center=360+index*pitch;
      const phase=reduced?0:Math.sin(time*1.05+index);
      const x=center+phase*80,y=86-16*phase*phase;
      const boost=play('plane',x,y,155,119,center);
      const angle=.13*phase+.20*boost*Math.sin(4*Math.PI*boost);
      const width=133;
      plane.visible=prop.visible=light.visible=x>scroll-width&&x<scroll+w*unit+width&&focus<.99;
      plane.width=width/unit;plane.height=plane.width*texture.height/texture.width;
      plane.position.set(screenX(x,scene),screenY(y,scene));plane.rotation=angle;
      plane.tint=prop.tint=tint;plane.alpha=prop.alpha=1-focus;
      cords.forEach((s,i)=>{
        const offset=i?36:-33;
        const bx=x+offset*Math.cos(angle),by=y+offset*Math.sin(angle);
        const dx=center+offset-bx,dy=by-Math.min(-330,top);
        s.position.set(screenX(bx,scene),screenY(by,scene));
        s.rotation=Math.atan2(dx,dy);s.width=1.9/unit;s.height=Math.hypot(dx,dy)/unit;
        s.visible=plane.visible;s.alpha=.73*(1-focus);
      });
      const axle=width*.482;
      prop.position.set(plane.x+axle*Math.cos(angle)/unit,plane.y+(axle*Math.sin(angle)+12)/unit);
      prop.width=9/unit;prop.height=51/unit;
      prop.rotation=spin-boost*Math.PI*4;
      light.position.copyFrom(prop.position);light.width=light.height=31/unit;light.alpha=(night*.55+boost*.65)*(1-focus);
    });
  };
}


// A seated companion on the rug faces the three puppet-theatre doors.
export function guests(target,art,reduced){
  return ['elephant','fox','giraffe','doll'].map(name=>{
    const texture=art[name],h=78,w=h*texture.width/texture.height;
    const root=document.createElement('div'),c=document.createElement('canvas');
    root.className='A';root.style.display='none';
    c.width=texture.width;c.height=texture.height;
    c.getContext('2d').drawImage(texture.source.resource,0,0);
    c.style.cssText='width:'+w+'px;height:'+h+'px;left:'+(-w/2)+'px;top:'+(-h)+'px;transform-origin:50% 100%';
    const shade=document.createElement('div');
    shade.style.cssText='position:absolute;width:96px;height:15px;left:-48px;top:-7px;background:radial-gradient(ellipse,#51283299,transparent 70%)';
    root.append(shade,c);target.append(root);
    return {root,small:false,hide(){root.style.display='none';},remove(){root.remove();},
      place(x,y,k,facing,t,cheer){
        root.style.display='';
        root.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+facing*k+','+k+')';
        if(!reduced)c.style.transform='rotate('+(-cheer*9)+'deg) scaleY('+(1-.045*cheer+.012*Math.sin(t*2))+')';
      }};
  });
}

export function paintBlock(el,inner,index){
  const color=['#ab4542','#217674','#55478c'][index];
  el('rect',{x:-49,y:-85,width:98,height:92,rx:11,fill:'#854427'},inner);
  el('rect',{x:-50,y:-92,width:100,height:92,rx:10,fill:'#efb46f',stroke:'#915632','stroke-width':2},inner);
  el('rect',{class:'body',x:-44,y:-86,width:88,height:80,rx:7,fill:'#fff1cd',stroke:color,'stroke-width':5},inner);
  el('rect',{class:'ring',x:-54,y:-96,width:108,height:105,rx:12,fill:'none',stroke:'#973050','stroke-width':4,opacity:0},inner);
}

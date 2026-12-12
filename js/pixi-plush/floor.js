import {screenX,screenY} from './layout.js';

// Small tableaux flank the runner. The second row is visible on tall phones.
const arrangements=[
  [['hamper',-245,147],['ball',-42,73],['top',120,94],['robot',244,121]],
  [['horse',-199,148],['rings',-68,86],['fox',110,127],['drum',234,80]],
  [['castle',-209,164],['doll',-50,117],['elephant',88,106],['ball',247,74]],
  [['robot',-232,110],['top',-101,93],['giraffe',55,160],['drum',201,90]],
  [['horse',-202,152],['books',-32,76],['ball',131,67],['rings',262,100]],
  [['hamper',-233,137],['doll',-90,138],['top',80,106],['elephant',225,115]]
];

function spinningTop(stage,top){
  // Remap the painted diamond belt along a cylinder. Its brass spindle,
  // silhouette and highlight keep the same orientation to the window.
  const source=top.source.resource;
  return Array.from({length:16},(_,i)=>stage.brush(164,204,c=>{
    c.drawImage(source,0,0,164,204);
    c.save();c.beginPath();c.ellipse(82,113,73,25,0,0,Math.PI*2);c.clip();
    for(let x=14;x<150;x++){
      const u=(x-82)/72;
      const lon=Math.asin(u);
      const phase=(lon*1.43-i/16+4)%1;
      const sample=top.width*(.38+.245*phase);
      const edge=1-Math.sqrt(1-u*u);
      c.globalAlpha=Math.min(1,(1-Math.abs(u))*6);
      c.drawImage(source,sample,top.height*.50,3,top.height*.132,x,102-edge*9,1,27);
    }
    c.restore();
  }));
}

export function floorToys(stage,art,shadow,glow){
  const spins=spinningTop(stage,art.top);
  const items=[];
  const frontSets=[
    [['quilt-box',-154,194],['fox',52,147],['drum',185,91]],
    [['books',-219,109],['giraffe',-4,188],['ball',220,96]],
    [['basket',-130,161],['doll',73,164],['rings',225,123]],
    [['chest',-172,191],['elephant',43,140],['top',210,121]],
    [['hamper',-192,179],['drum',-38,98],['robot',162,173]],
    [['ball',-215,106],['horse',-13,192],['fox',192,145]]
  ];
  for(const [row,sets] of [arrangements,frontSets].entries()){
    for(let index=0;index<arrangements.length;index++){
      const group=sets[index];
      for(const [name,x,h] of group){
        const height=h;
        const home=320+640*index+x+(row?121:0);
        const floor=(row?942:691)+24*Math.sin(home*.19);
        const shade=stage.sprite(shadow,.5,.5);
        const toy=stage.sprite(art[name],.5,name==='ball'?.5:.992);
        const eyes=name==='robot'?[stage.sprite(glow,.5),stage.sprite(glow,.5)]:[];
        items.push({name,home,height,floor,shade,toy,eyes,phase:0});
      }
    }
  }
  return (scene,play)=>{
    const {w,h,unit,scroll,top,time,tint,focus,reduced,dt,night}=scene;
    const period=arrangements.length*640;
    for(const item of items){
      const {name,home,height,floor,shade,toy,eyes}=item;
      const base=home+period*Math.round((scroll+w*unit*.5-home)/period);
      const visible=base>scroll-210&&base<scroll+w*unit+210&&floor-height<top+h*unit&&floor>top&&focus<.99;
      shade.visible=toy.visible=visible;
      for(const eye of eyes)eye.visible=visible;
      if(!visible)continue;
      const width=height*art[name].width/art[name].height;
      const fixed=['books','chest','basket','quilt-box','castle'].includes(name);
      const boost=fixed?0:play(name,base,floor-height/2,width+(name==='ball'?90:0),height);
      const beat=boost*Math.sin(boost*Math.PI*4);
      const t=reduced?0:time;
      let x=base,y=floor,angle=0,air=0;
      if(name==='horse'){
        angle=reduced?0:(.115+boost*.16)*Math.sin(t*2.7+home);
        // Roll about the centre of curvature of the wooden rockers.
        const r=height*.83;
        x+=r*(angle-Math.sin(angle));y-=r*(1-Math.cos(angle));
      }else if(name==='ball'){
        const r=height/2;
        const roll=reduced?0:38*Math.sin(t*1.34+home);
        const u=(1-boost)*3,step=Math.floor(u),fraction=u-step;
        air=4*fraction*(1-fraction)*height*.96*Math.pow(.46,step);
        x+=roll;y-=r+air;angle=roll/r;
      }else if(name==='top'){
        item.phase+=dt*(2+boost*5);
        toy.texture=spins[Math.floor(item.phase*16)%16];
        angle=reduced?0:(.13-.11*boost)*Math.sin(item.phase*2.7);
      }else if(name==='robot'){
        const step=reduced?0:Math.sin(t*2.4+home);
        angle=.06*step+.13*beat;
        y-=Math.abs(Math.sin(angle))*width*.25;
        eyes.forEach((s,i)=>{
          const dx=width*(i?.105:-.105),dy=-height*.755;
          s.position.set(screenX(x+Math.cos(angle)*dx-Math.sin(angle)*dy,scene),
            screenY(y+Math.sin(angle)*dx+Math.cos(angle)*dy,scene));
          s.width=s.height=height*.21/unit;s.alpha=(1-focus)*(.36+.24*step+.32*night+.44*boost);
        });
      }else if(!fixed){
        angle=.11*beat;
      }
      const squash=name==='drum'?1-.085*Math.abs(beat):1;
      toy.position.set(screenX(x,scene),screenY(y,scene));toy.rotation=angle;
      toy.width=width/unit;toy.height=height*squash/unit;toy.tint=tint;toy.alpha=1-focus;
      shade.position.set(screenX(x,scene),screenY(floor,scene));
      shade.width=(name==='top'?.47:1.04)*width/unit;shade.height=height*.16/unit;
      shade.alpha=(1-focus)*.91*(1-.63*air/height);
    }
  };
}

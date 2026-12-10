import {Container,Sprite} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import {roomLayout,screenX,screenY} from './layout.js';

const props=[
  ['books',-90,635,72],['basket',685,677,126],['horse',1345,630,117],
  ['chest',2080,657,143],['books',2620,670,77],['basket',3500,648,114],
  ['horse',4260,671,130],['books',4960,647,75],['chest',5640,665,132],['basket',6300,652,119],
  ['quilt-box',548,920,201],['books',1970,875,126],['quilt-box',3270,925,232],
  ['basket',4790,865,165],['quilt-box',6620,913,182]
];

export function furnishings(stage,textures){
  const root=new Container();stage.add(root);
  const shadow=stage.brush(120,32,c=>{
    c.scale(1,32/120);const g=c.createRadialGradient(60,60,0,60,60,58);
    g.addColorStop(0,'#463042ab');g.addColorStop(.4,'#60433968');g.addColorStop(1,'#61415800');
    c.fillStyle=g;c.fillRect(0,0,120,120);
  });
  const pieces=props.map(([name,x,y,height])=>{
    const shade=new Sprite(shadow),art=new Sprite(textures[name]);
    shade.anchor.set(.5,.5);art.anchor.set(.5,.99);root.addChild(shade,art);
    return {x,y,height,art,shade};
  });
  return scene=>{
    const {w,scroll,unit,tint,focus}=scene,period=7050,center=scroll+w*unit*.5;
    for(const {x,y,height,art,shade} of pieces){
      const wx=x+period*Math.round((center-x)/period);
      const px=screenX(wx,scene),py=screenY(y,scene);
      art.visible=shade.visible=px> -height/unit&&px<w+height/unit&&focus<.995;
      if(!art.visible)continue;
      art.height=height/unit;art.width=art.height*art.texture.width/art.texture.height;
      art.position.set(px,py);art.tint=tint;art.alpha=1-focus;
      shade.position.set(px+height*.028/unit,py-2/unit);
      shade.width=art.width*1.10;shade.height=height*.12/unit;shade.alpha=art.alpha;
    }
  };
}

export function hangingMobiles(stage,texture){
  const pendants=[.32,1.66].map(phase=>({phase,s:stage.sprite(texture,.5,0)}));
  return scene=>{
    const {w,scroll,unit,time,tint,focus}=scene;
    const period=2*roomLayout.panelWidth,center=scroll+w*unit*.5;
    for(const {phase,s} of pendants){
      const base=phase*roomLayout.panelWidth-roomLayout.panelOffset;
      const x=base+period*Math.round((center-base)/period);
      s.height=(phase<1?147:122)/unit;s.width=s.height*texture.width/texture.height;
      s.position.set(screenX(x,scene),screenY(-49,scene));
      s.rotation=.034*Math.sin(time*.80+phase)+.013*Math.sin(time*.49+phase);
      s.visible=s.x> -s.width&&s.x<w+s.width;s.tint=tint;s.alpha=1-.70*focus;
    }
  };
}

import {Container,Sprite} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import {roomLayout,screenX,screenY} from './layout.js';

export function woodenRailway(stage,textures){
  const root=new Container();stage.add(root);
  function sprite(texture,x=.5,y=.5){
    const s=new Sprite(texture);s.anchor.set(x,y);root.addChild(s);return s;
  }
  const disc=stage.brush(48,48,c=>{
    c.translate(24,24);
    const circle=(r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();};
    circle(23,'#6c4137');circle(20,'#b56348');circle(16,'#e1ac70');circle(12,'#97523f');
    c.strokeStyle='#e7ae70';c.lineWidth=3.2;
    for(let i=0;i<5;i++){c.rotate(Math.PI*2/5);c.beginPath();c.moveTo(0,0);c.lineTo(13,0);c.stroke();}
    circle(5,'#efca87');circle(2,'#765143');
  });
  const dowel=stage.brush(20,6,c=>{c.fillStyle='#774b38';c.fillRect(0,0,20,6);c.fillStyle='#e0b27a';c.fillRect(0,0,20,2);});
  const cotton=stage.brush(48,40,c=>{const g=c.createRadialGradient(24,20,0,24,20,22);g.addColorStop(0,'#fff2dcce');g.addColorStop(.51,'#f2dfc5a5');g.addColorStop(1,'#eee0d300');c.fillStyle=g;c.fillRect(0,0,48,40);});
  const shade=stage.brush(120,20,c=>{c.scale(1,1/6);const g=c.createRadialGradient(60,60,0,60,60,60);g.addColorStop(0,'#543447a8');g.addColorStop(1,'#54344700');c.fillStyle=g;c.fillRect(0,0,120,120);});
  const headlight=sprite(stage.brush(180,42,c=>{
    c.scale(1,.24);const g=c.createRadialGradient(84,84,0,84,84,82);
    g.addColorStop(0,'#ffdea2a8');g.addColorStop(.52,'#f8be673a');g.addColorStop(1,'#e7a44d00');
    c.fillStyle=g;c.fillRect(0,0,180,180);
  }));
  const cars=textures.map((texture,i)=>{
    const width=[96,79,85][i],r=i===0?10:8,shadow=sprite(shade),link=sprite(dowel);
    const wheels=Array.from({length:i===0?3:2},()=>sprite(disc));
    const body=sprite(texture,.5,1);
    return {width,r,shadow,link,wheels,body};
  });
  const rod=sprite(dowel);
  const lens=sprite(stage.brush(52,52,c=>{
    const g=c.createRadialGradient(26,26,0,26,26,26);g.addColorStop(0,'#fffada');g.addColorStop(.21,'#ffe7a4d9');g.addColorStop(.62,'#ffc47140');g.addColorStop(1,'#ffb75600');c.fillStyle=g;c.fillRect(0,0,52,52);
  }));
  const puffs=Array.from({length:6},()=>sprite(cotton));
  // The train works a short push-pull service alongside the walking route.
  // Its axle angle integrates signed travel on the rails, including reversals.
  let engineWorld=NaN,lastHero=NaN,velocity=0,distance=0;
  const scale=1.02;
  return (scene,play)=>{
    const {time,dt,unit,hero,reduced,focus,tint,night}=scene;
    const goal=hero.x+125+(reduced?0:142*Math.sin(time*.30));
    if(!Number.isFinite(engineWorld)||Math.abs(hero.x-lastHero)>400||reduced){
      engineWorld=goal;velocity=0;
    }else{
      const demand=Math.max(-325,Math.min(325,(goal-engineWorld)*2.1));
      velocity+=(demand-velocity)*(1-Math.exp(-dt*3.1));
      const travel=velocity*dt;engineWorld+=travel;distance+=travel/scale;
    }
    lastHero=hero.x;
    root.position.set(screenX(engineWorld,scene),screenY(roomLayout.rail,scene));
    root.scale.set(scale/unit);root.alpha=1-.76*focus;
    const whistle=play('train',engineWorld-93,roomLayout.rail-36,284,78,0);
    let x=0;
    for(const [i,car] of cars.entries()){
      const {width,r,body,shadow,link,wheels}=car;
      if(i)x-=(cars[i-1].width+width)*.5+7;
      shadow.position.set(x+4,0);shadow.width=width*1.08;shadow.height=7;
      body.position.set(x,-r*1.05);body.width=width;body.height=width*body.texture.height/body.texture.width;body.tint=tint;
      link.position.set(x-width/2-3,-r*.95);link.visible=i<2;link.width=13;link.height=4;link.tint=tint;
      wheels.forEach((s,j)=>{s.position.set(x+width*.65*(j/(wheels.length-1)-.5),-r);s.width=s.height=2*r;s.rotation=distance/r;s.tint=tint;});
    }
    const engine=cars[0];
    const spin=distance/engine.r;
    rod.position.set(engine.r*.42*Math.cos(spin),-engine.r+engine.r*.42*Math.sin(spin));
    rod.width=engine.width*.65;rod.height=2.9;rod.tint=tint;
    lens.position.set(engine.width*.468,-engine.r-engine.body.height*.42);
    headlight.position.set(engine.width*.99,-1);headlight.width=128;headlight.height=17;
    headlight.alpha=night*(1-focus*.65);
    lens.scale.set(.32+night*.53);lens.alpha=Math.min(1,.15+.75*night+.73*whistle);
    for(const [i,p] of puffs.entries()){
      const age=(time*.65-whistle+i/puffs.length+1)%1;
      p.position.set(engine.width*.30-age*47,-engine.body.height-engine.r-age*(22+whistle*45));
      p.scale.set(.09+(.33+whistle*.44)*age);p.alpha=reduced?0:(1-age)*Math.sin(Math.PI*age)*(.28+.34*whistle+.40*Math.min(1,Math.abs(velocity)/85))*(1-night*.26);
    }
  };
}

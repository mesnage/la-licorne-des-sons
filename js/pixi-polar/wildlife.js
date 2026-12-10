import { MeshPlane } from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';

export const animals=[
  ['chick','emperor-penguin',57,0],['penguin','emperor-penguin',105,670],
  ['fox','arctic-fox',71,1260],['bear','polar-bear',116,1890],
  ['walrus','walrus',84,2500],['owl','snowy-owl',77,0]
];
const smooth=v=>{const x=Math.max(0,Math.min(1,v));return x*x*(3-2*x);};

export function createColony(stage,textures,ice,reduced){
  const ring=stage.brush(124,24,c=>{
    c.strokeStyle='#e2ffff';c.lineWidth=2;
    c.beginPath();c.ellipse(62,12,59,9,0,0,Math.PI*2);c.stroke();
  });
  const cast=animals.map(([name,species,height,home],i)=>{
    const island=stage.sprite(stage.textures[3+i%3],.5,.46);
    const ripple=stage.sprite(ring,.5,.5);
    const mesh=new MeshPlane({texture:textures[i],verticesX:9,verticesY:8});
    stage.add(mesh);
    const buffer=mesh.geometry.getBuffer('aPosition');
    const tw=textures[i].width,th=textures[i].height;
    mesh.pivot.set(tw*.5,th);
    return {name,species,height,home,mesh,island,ripple,buffer,original:buffer.data.slice(),tw,th,
      mood:0,x:0, facing:1,box:null};
  });
  let rest=0,chickX=null;
  function draw({time,dt,hero,scroll,unit,top,w,h,focus,tint,night}){
    rest=hero.moving?0:rest+dt;
    const goal=hero.x+137;
    if(chickX===null||Math.abs(chickX-goal)>760)chickX=goal;
    const before=chickX;
    chickX+=(goal-chickX)*(reduced?1:1-Math.exp(-dt*3.1));
    for(const a of cast){
      const {mesh,island,ripple,name,tw,th}=a;
      const chick=name==='chick',owl=name==='owl',fox=name==='fox',walrus=name==='walrus';
      const loop=3060;
      const visit=a.home+loop*Math.round((scroll+w*unit*.5-a.home)/loop);
      const paw=fox?Math.pow(Math.max(0,Math.sin(time*.91)),5):0;
      const world=chick?chickX:visit;
      const glide=(time*.043+.16)%1;
      const x=owl?glide*(w+240)-120:(ice.x(world)-scroll)/unit;
      const y=owl?h*(.15+.065*Math.sin(time*.42)):(ice.y(world)-top-(chick?11:77))/unit;
      const size=a.height/unit*(owl?.86+.34*night:1);
      const show=(1-focus)*(owl?.55+.45*night:1);
      a.mood=Math.max(0,a.mood-dt*1.1);a.x=world;
      mesh.visible=show>.01&&x>-size*2&&x<w+size*2;
      island.visible=mesh.visible&&!owl&&!chick;
      ripple.visible=false;a.box=null;
      if(!mesh.visible)continue;
      if(island.visible){
        island.position.set(x,y+3/unit);island.width=Math.max(132/unit,size*tw/th*1.45);
        island.height=48/unit;island.tint=tint;island.alpha=show;
      }
      const speed=chick?Math.min(1,Math.abs(chickX-before)/Math.max(.001,dt)/100):0;
      const sleep=chick&&!reduced?smooth((rest-3)/2)*(1-a.mood):0;
      const greet=name==='bear'?smooth(1-Math.abs(hero.x-world)/390)*smooth(rest):0;
      const wave=reduced?0:Math.sin(time*(chick?8:3.3));
      const hop=reduced?0:(chick?ice.step(chickX)*speed:0)+Math.sin(a.mood*Math.PI)*13+speed*Math.abs(wave)*3+(fox?paw*8:0);
      if(!owl&&Math.abs(hero.x-world)>32)a.facing=chick&&hero.moving?1:hero.x>world?1:-1;
      mesh.position.set(x,y-hop/unit);mesh.scale.set(a.facing*size/th,size/th);
      mesh.alpha=show;mesh.tint=tint;
      // Local mesh weights keep feet planted while the head bows, the chick
      // nestles into its down, or the owl's outer flight feathers beat.
      for(let j=0;j<a.original.length;j+=2){
        const ox=a.original[j],oy=a.original[j+1],u=ox/tw,v=oy/th;
        const upper=(1-v)*(1-v),head=smooth((u-.56)/.35)*upper;
        const wing=owl?Math.pow(Math.abs(2*u-1),1.25)*(.8-.5*v):0;
        a.buffer.data[j]=ox+tw*(upper*wave*speed*.048+head*greet*.044);
        a.buffer.data[j+1]=oy+th*(upper*sleep*.29+head*(greet*.21+walrus*.052*wave)
          +wing*wave*.24+upper*(reduced?0:.012*Math.sin(time*1.8))-.14*a.mood*upper);
      }
      a.buffer.update();
      if(walrus||a.mood>.01){
        const pulse=walrus?(time*.47)%1:1-a.mood;
        ripple.visible=!reduced;ripple.position.set(x,y+7/unit);ripple.width=size*(.55+1.6*pulse);
        ripple.height=ripple.width*.11;ripple.alpha=show*(1-pulse)*.55;
      }
      const width=size*tw/th;
      a.box={species:a.species,x:x-width*.5,y:mesh.y-size,width,height:size};
    }
  }
  const visible=()=>cast.filter(a=>a.box&&a.box.x>=0);
  const cheer=()=>{for(const a of visible())a.mood=1;};
  return {draw,herd:{species:[...new Set(animals.map(a=>a[1]))],cheer,
    targets:()=>visible().map(a=>a.box),
    poke(x,y,pad=10){
      const a=visible().find(({box:b})=>x>b.x-pad&&x<b.x+b.width+pad&&y>b.y-pad&&y<b.y+b.height+pad);
      if(!a)return null;a.mood=1;return a.species;
    },
    wave(x){const nearest=visible().sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
      if(!nearest)return null;nearest.mood=1;return nearest.species;}
  }};
}

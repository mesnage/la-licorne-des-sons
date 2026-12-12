import {createPaintedStage} from '../pixi-stage.js';
import {roomLayout,screenX,screenY} from './layout.js';
import {woodenRailway} from './train.js';
import {room} from './paint.js';
import {friends,cast,route} from './friends.js';
import {unpack,playtime,windowToys,aviator,guests,paintBlock} from './toybox.js';
import {fairyLights} from './lights.js';
import {fairground} from './fairground.js';
import {floorToys} from './floor.js';
import {hangingMobiles} from './nursery.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const n=clamp(x);return n*n*(3-2*n);};

export async function createPlush(view,reduced,{dress,lightCast}){
  const names=['window-seat','puppet-theatre','wool-runner','tent','horse','books','felt-mobile','toybox','shelf','chest','basket','quilt-box',
    ...cast.map(a=>a[0]),'sleeping','engine','wagon','coach'];
  const stage=await createPaintedStage(view,names.map(n=>'assets/pixi-plush/'+n+'.webp'),room,{},
    {maxDensity:2,maxEdge:2560,textureUniforms:['uTheatre','uWool']});
  try{
    const art=Object.fromEntries(names.slice(1).map((name,i)=>[name,stage.textures[i]]));
    Object.assign(art,unpack(stage,art.toybox));
    const shadow=stage.brush(128,32,c=>{
      c.scale(1,.25);
      const g=c.createRadialGradient(64,64,1,64,64,64);
      g.addColorStop(0,'#492537ba');g.addColorStop(.52,'#63323477');g.addColorStop(1,'#76363900');
      c.fillStyle=g;c.fillRect(0,0,128,128);
    });
    const performers=windowToys(stage,art,shadow);
    const tent=stage.sprite(art.tent,.5,1);
    const glow=stage.brush(64,64,c=>{
      const g=c.createRadialGradient(32,32,0,32,32,32);
      g.addColorStop(0,'#fffae5');g.addColorStop(.12,'#fff2bfed');g.addColorStop(.45,'#ffd18261');g.addColorStop(1,'#ffbd6500');
      c.fillStyle=g;c.fillRect(0,0,64,64);
    });
    const lights=fairyLights(stage,glow);
    const stars=Array.from({length:6},()=>stage.sprite(glow,.5,.5));
    const mobiles=hangingMobiles(stage,art['felt-mobile']);
    const rides=fairground(stage,art,glow,shadow);
    const plane=aviator(stage,art.plane,glow);
    const train=woodenRailway(stage,[art.engine,art.wagon,art.coach]);
    const standalone=!new window.URLSearchParams(location.search).has('scene');
    const finalStop=320+6*640+260; // End of the standalone six-letter walk.
    let time=0,flash=0,focus=0,grade,last='',doorFloor=.5;
    const signal=()=>{flash=1;};
    const toys=friends(stage,cast.map(([name])=>art[name]),art.sleeping,reduced,signal);
    const props=floorToys(stage,art,shadow,glow);
    const lint=Array.from({length:reduced?0:26},()=>stage.sprite(glow,.5,.5));
    const playroom=playtime(stage,reduced);
    const lamp=stage.sprite(glow,.5,.5);
    function draw({dt=0,scroll=0,unit=1,top=0,hero={x:320,moving:false},horn,question=false}){
      if(stage.destroyed)return;
      dt=Math.max(0,dt);
      const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight),motionDt=dt;
      if(reduced){const pose=[w,h,scroll,unit,top,hero.x,question,flash].join('/');if(last===pose&&!flash)return;last=pose;dt=0;}
      time+=dt;flash=Math.max(0,flash-motionDt*.37);
      focus=dt?focus+(Number(question)-focus)*(1-Math.exp(-dt*9)):Number(question);
      const stops=Math.max(0,(hero.x-320)/640);
      const day=standalone?clamp((hero.x-320)/(finalStop-320)):stops>0&&stops%10<.00001?1:(stops%10)/10;
      const night=smooth((day-.55)/.45);
      // The reverse view tilts down to place the answer doors on the runner.
      const cameraTop=top+focus*(500-doorFloor*h*unit-top);
      stage.camera.set([scroll,unit,cameraTop,1]);stage.weather.set([time,day,flash,focus]);
      const shade=night*(1-.38*focus),rgb=[1-.48*shade,1-.42*shade,1-.25*shade];
      const tint=(Math.round(rgb[0]*255)<<16)|(Math.round(rgb[1]*255)<<8)|Math.round(rgb[2]*255);
      grade?.(.075+.63*shade);
      const scene={scroll,unit,w,h,top:cameraTop,time,dt,hero,night,focus,tint,reduced,flash,standalone};
      playroom.begin(scene);
      performers(scene,playroom.play);
      const end=standalone?finalStop:320+6400*Math.max(1,Math.ceil(stops/10));
      tent.height=190/unit;tent.width=tent.height*art.tent.width/art.tent.height;
      tent.position.set(screenX(end+126,scene),screenY(roomLayout.rail-18,scene));
      tent.tint=tint;tent.alpha=1-focus;
      for(const [i,s] of stars.entries()){
        const level=i%3,x=(i<3?-1:1)*[.198,.138,.119][level];
        s.position.set(tent.x+tent.width*x,tent.y-tent.height*(.346+level*.097));
        const pulse=Math.max(0,1-Math.abs((1-flash)*1.6-i/5)*4.)*Number(flash>0);
        s.width=s.height=(18+18*pulse)/unit;s.alpha=(night*.72+pulse*.54)*(1-focus);
      }
      lights(scene);
      mobiles(scene);
      rides(scene,playroom.play);
      plane(scene,playroom.play);
      train(scene,playroom.play);
      toys.draw({...scene,motionDt,tent:{x:tent.x+.43*tent.width,y:screenY(425,scene),arrival:day}});
      props(scene,playroom.play);
      const bayWidth=roomLayout.panelWidth,period=bayWidth*2;
      const bay=(.50*bayWidth-roomLayout.panelOffset)+period*Math.round((scroll+w*unit*.5-(.50*bayWidth-roomLayout.panelOffset))/period);
      for(const [i,s] of lint.entries()){
        const phase=time*(.34+.09*(i%3))+i*2.39;
        const y=188+((i*71+time*2.8)%372);
        const x=bay+(y-290)*.43+Math.sin(phase)*17+(i*.618%1-.5)*239;
        s.position.set(screenX(x,scene),screenY(y,scene));s.width=s.height=(3+(i%4)*.7)/unit;
        s.alpha=(.15+.22*(.5+.5*Math.sin(phase)))*(1-focus)*(.95-.58*night);
      }
      lamp.position.set(horn?.x??0,horn?.y??0);lamp.scale.set((.8+night*.9)/unit);lamp.alpha=horn?night*.46*(1-focus):0;
      playroom.twinkle();
      stage.render(w,h);
    }
    draw({});
    const herd={...toys.herd,poke(x,y){return toys.herd.poke(x,y)??playroom.poke(x,y);}};
    const fauna={...herd,update(){},destroy(){},guests:target=>guests(target,art,reduced)};
    return {draw,route,herd,fauna,paintBlock,companionGap:144,companionLane:13,road:'gpu',ownsArrivalLight:true,
      paintHouse({el,g,dw,dh}){
        el('rect',{x:-dw*.53,y:-dh*1.10,width:dw*1.06,height:dh*1.10,fill:'#765849'},g);
        el('image',{href:'assets/pixi-plush/theatre-door.webp',x:-dw*.64,y:-dh*1.26,
          width:dw*1.28,height:dh*1.285,preserveAspectRatio:'none'},g);
      },
      dressFork(parts){dress(parts);parts.paths.setAttribute('opacity','0');parts.deco.setAttribute('display','none');
        doorFloor=Math.min(...parts.doors.map(d=>d.y))/Math.max(1,parts.layout.h);last='';},
      lightCast(...args){grade=lightCast(...args);},cheer:signal,destroy:stage.destroy};
  }catch(error){stage.destroy();throw error;}
}

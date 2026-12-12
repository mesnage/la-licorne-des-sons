import {createPaintedStage} from '../pixi-stage.js';
import {canopyAir} from '../pixi-canopy/air.js';
import {lightCast,dressFork} from './cast.js';
import {fragment,waterline} from './valley.js';
import {firstHalt,spacing,perchX,perchY,bankY,route,crossings} from './bridges.js';
import {bankRow,scenery} from './scenery.js';
import {hornbills} from './hornbills.js';
import {dolphinPods} from './dolphins.js';

function paintWing(c) {
  c.beginPath();
  c.moveTo(4, 41);
  c.bezierCurveTo(10, 25, 30, 2, 60, 2);
  c.bezierCurveTo(63, 18, 54, 35, 38, 40);
  c.bezierCurveTo(56, 48, 36, 68, 23, 60);
  c.quadraticCurveTo(11, 59, 4, 41);
  const blue = c.createLinearGradient(9, 49, 61, 8);
  blue.addColorStop(0, '#214e67');
  blue.addColorStop(.38, '#39a99c');
  blue.addColorStop(.66, '#78ddd0');
  blue.addColorStop(.84, '#306b82');
  blue.addColorStop(1, '#202e43');
  c.fillStyle = blue;
  c.fill();
  c.strokeStyle = '#283d48';
  c.lineWidth = 2.5;
  c.stroke();
  c.strokeStyle = '#387780';
  c.lineWidth = 1;
  for (const [x, y] of [[56, 8], [53, 20], [44, 30], [31, 56]]) {
    c.beginPath(); c.moveTo(5, 41); c.quadraticCurveTo(26, 39, x, y); c.stroke();
  }
  c.fillStyle = '#f6edbf';
  for (const [x, y] of [[55, 10], [53, 16], [49, 22]]) {
    c.beginPath(); c.ellipse(x, y, 2, 1.5, -.8, 0, Math.PI * 2); c.fill();
  }
}

const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const n=clamp(x);return n*n*(3-2*n);};

export async function createJungle(view,reduced){
  const names=['basin','cascade','bank-tree','dolphin','islet','hornbill','bromeliad','split-leaf','spring-islet','timber','jungle-gate'];
  const urls=names.map(n=>'assets/pixi-jungle/'+n+'.webp');
  urls.push('assets/pixi-canopy/landing.webp');
  const hornPosition=new Float32Array([-2,-2]),size=new Float32Array(2);
  const stage=await createPaintedStage(view,urls,fragment,{uHorn:{value:hornPosition,type:'vec2<f32>'}},{maxDensity:2,maxEdge:2560});
  let scene,pods,nearPods,air,walk;
  try{
    const [falls,tree,dolphin,islet,hornbill,bloom,leaves,spring,wood]=stage.textures;
    const terrace=stage.textures[stage.textures.length-1];
    scene=scenery(stage,size);
    const cataracts=bankRow(scene,falls,{kind:0,depth:.24,pitch:875,offset:525,height:190,water:29,haze:.16});
    pods=dolphinPods(stage,dolphin,size,reduced);
    const farTrees=bankRow(scene,tree,{kind:1,depth:.39,pitch:940,offset:-10,height:202,water:95,haze:.21});
    const palms=bankRow(scene,tree,{kind:1,depth:.62,pitch:1390,offset:870,height:298,water:130,haze:.05});
    air=canopyAir(stage,size,reduced);
    const islands=Array.from({length:8},()=>[islet,spring].map((tex,i)=>scene.shoreline(tex,i===0?2:4)));
    walk=crossings(stage,wood);
    nearPods=dolphinPods(stage,dolphin,size,reduced,true);
    const landing=scene.card(terrace,2);
    const birds=hornbills(stage,hornbill,reduced);
    const wing=stage.brush(64,68,paintWing);
    const morphos=Array.from({length:5},()=>[stage.sprite(wing,.06,.65),stage.sprite(wing,.06,.65)]);
    const vines=Array.from({length:6},()=>stage.sprite(leaves,.08,.04));
    const plants=Array.from({length:6},()=>stage.sprite(bloom,.5,.98));
    const promenade=new window.URLSearchParams(location.search).has('promenade');
    let time=0,focus=0,flash=0,last='',grade,doorFloor=.5,visit=0;
    function draw({dt=0,scroll=0,unit=1,top=0,progress=0,question=false,velocity=0,hero={x:320},horn}){
      if(stage.destroyed)return;
      const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);
      if(reduced){
        const pose=[w,h,scroll,unit,top,hero.x,progress,question,flash,horn?.x,horn?.y].join('/');
        if(last===pose&&!flash)return;last=pose;
      }else time+=dt;
      flash=Math.max(0,flash-dt*.72);
      focus=dt&&!reduced?focus+(Number(question)-focus)*(1-Math.exp(-dt*12)):Number(question);
      visit+=((!velocity&&!question&&horn&&!reduced?1:0)-visit)*(1-Math.exp(-dt*.82));
      const stops=Math.max(0,(hero.x-firstHalt)/spacing);
      const day=promenade?progress:stops&&stops%10<.00001?1:(stops%10)/10;
      const night=smooth((day-.71)/.255),shade=night*(1-.38*focus);
      const tint=((255-Math.round(118*shade))<<16)|((255-Math.round(93*shade))<<8)|255-Math.round(64*shade);
      const shore=waterline(top,unit,h);
      size.set([w,h]);stage.camera.set([scroll,unit,top,shore]);stage.weather.set([time,day,flash,focus]);
      hornPosition.set(horn?[horn.x/w,horn.y/h]:[-2,-2]);grade?.((.09+.84*shade));
      const frame={w,h,unit,top,scroll,time,night,flash,focus,tint,shore};
      cataracts(frame);pods.draw(frame);farTrees(frame);palms(frame);
      const first=Math.floor((scroll-firstHalt)/spacing);
      islands.forEach((pair,j)=>{
        const id=first+j,x=(firstHalt+id*spacing-scroll)/unit;
        const W=(421+12*Math.sin(id*2.7))/unit,dir=id%2?1:-1;
        pair.forEach((place,k)=>{
          const visible=Math.abs(id)%3===1?k===0:k===1;
          const base=(615+7*Math.sin(id*3.6)-top)/unit;
          const H=(base-(bankY(id)-top)/unit)/(k===0?.78:.76);
          place(x-dir*W*.5,base,dir*W,H,id,visible?1-focus:0);
        });
      });
      walk.draw(frame);nearPods.draw(frame);
      const landH=Math.max((h*(1-doorFloor)+8)/.77,w*.51),landW=Math.max(w+4,landH*1.5);
      landing((w-landW)*.5,h*doorFloor-landH*.23,landW,landH,0,focus);
      birds.draw(frame,hero);
      morphos.forEach((pair,i)=>{
        const phase=time*(.67+i*.046)+i*2.4,plane=.27+i*.085,span=w+95;
        let x=(((.12+i*.233)*w-scroll*plane/unit+18*Math.sin(phase)/unit)%span+span)%span-35;
        let y=h*shore+(-72+i*22+Math.sin(phase*1.43)*18)/unit;
        if(i===0&&horn){
          // This butterfly follows a continuous path around the horn, even across a camera wrap.
          x=horn.x+(10+Math.sin(phase)*57*(1-visit))/unit;
          y=horn.y+(-9+Math.cos(phase*1.43)*27*(1-visit))/unit;
        }
        pair.forEach((s,j)=>{
          s.position.set(x,y);s.scale.set((j?1:-1)*(.18+.05*i)*(.25+.75*Math.abs(Math.sin(time*5.7+i)))/unit,(.17+.04*i)/unit);
          s.rotation=Math.sin(phase)*.24;s.alpha=(1-focus)*(.78-.42*night);
        });
      });
      const center=scroll+w*unit*.5;
      for(let j=0;j<vines.length;j++){
        const pitch=717,id=Math.floor((center*.92-w*unit*.5)/pitch)-1+j,x=w*.5+(id*pitch+110-center*.92)/unit;
        const s=vines[j],width=(166+32*Math.cos(id*2.4))/unit;
        s.width=width;s.height=width*leaves.height/leaves.width;s.scale.x=Math.abs(s.scale.x)*(id%2?1:-1);
        s.position.set(x,-s.height*.18);s.rotation=.022*Math.sin(time*.67+id);s.tint=tint;s.alpha=1-.80*focus;
        const plant=plants[j],pid=Math.floor((center*1.12-w*unit*.5)/790)-1+j;
        plant.height=(143+19*Math.sin(pid*2.3))/unit;plant.width=plant.height*bloom.width/bloom.height;
        plant.position.set(w*.5+(pid*790+246-center*1.12)/unit,h+plant.height*.28);
        plant.rotation=.015*Math.sin(time*.81+pid);plant.tint=tint;plant.alpha=.98*(1-focus);
      }
      stage.render(w,h);
    }
    const targets=()=>[...birds.targets(),...nearPods.targets(),...pods.targets()];
    function cheer(){birds.answer(null);flash=1;}
    draw({});
    return {draw,route,lanternMount:{x:-perchX,y:perchY},companionGap:123,companionLane:4,road:'gpu',ownsArrivalLight:true,
      herd:{species:['hornbill','river-dolphin'],targets,cheer,wave(){if(!targets().length)return null;cheer();return targets()[0].species;},
        poke(x,y){const match=targets().find(b=>x>=b.x-4&&x<=b.x+b.width+4&&y>=b.y-4&&y<=b.y+b.height+4);
          if(!match)return null;
          birds.answer(match.id);flash=1;return match.species;}},
      paintHouse({el,g,dw,dh}){
        el('image',{href:'assets/pixi-jungle/jungle-gate.webp',x:-dw*.69,y:-dh*1.26,
          width:dw*1.38,height:dh*1.29,preserveAspectRatio:'none'},g);
      },
      dressFork(parts){dressFork(parts);parts.paths.setAttribute('opacity','0');parts.deco.setAttribute('display','none');
        doorFloor=Math.min(...parts.doors.map(d=>d.y))/Math.max(1,parts.layout.h);last='';},
      lightCast(el,svg,uni,pal){grade=lightCast(el,svg,uni,pal);walk.mount(el,uni);},cheer,
      destroy(){if(stage.destroyed)return;stage.destroy();walk.destroy();air.destroy();nearPods.destroy();pods.destroy();scene.destroy();}};
  }catch(error){stage.destroy();walk?.destroy();air?.destroy();nearPods?.destroy();pods?.destroy();scene?.destroy();throw error;}
}

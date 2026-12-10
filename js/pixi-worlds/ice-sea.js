export const iceArt=['berg-0','berg-1','berg-2','floe-0','floe-1','floe-2']
  .map(name=>'assets/pixi-worlds/'+name+'.webp');

export const polarWater=`
  // The disk sits immediately above the waterline in the painted panorama.
  vec2 sun=vec2(.5+(.655-aim)/uPlate.y,.245*horizon/uCrop.x);
  float waterline=.277*horizon/uCrop.x;
  vec2 ray=(q-sun)*vec2(uSize.x/uSize.y,1.);
  float angle=atan(ray.x,max(.0002,ray.y));
  float shafts=smoothstep(.22,.80,noise(vec2(angle*8.-t*.12,3.8)));
  float rays=shafts*exp(-length(ray)*2.5)*smoothstep(-.003,.030,ray.y);
  float depth=clamp((q.y-waterline)/(1.-waterline),0.,1.);
  float distanceScale=.15+depth*.99;
  float wxSea=(q.x-.50)*uSize.x/uSize.y/distanceScale+uCamera.x*.00026;
  float bands=log(1.+depth*13.)*39.;
  float swell=sin(bands+noise(vec2(wxSea*3.,depth*5.-t*.14))*3.-t*1.6);
  float chop=sin(2.9*bands+5.*wxSea+2.*sin(wxSea*3.-t*.37)-t*2.15);
  float wind=noise(vec2(wxSea*18.+t*.32,bands*.65));
  float crest=smoothstep(.47,.98,.58*swell+.29*chop+.39*(wind-.32));
  vec3 water=mix(vec3(.39,.60,.69),vec3(.17,.43,.56),smoothstep(.0,.85,depth));
  water+=vec3(.12,.17,.17)*(crest+.17*chop+.24*(wind-.5));
  // Retain the pigment of the original sea in the moving swells.
  vec2 pigment=vec2(.47+.11*sin(wxSea*.73+depth*4.),.300+.011*swell);
  water=mix(water,texture(uPainting,pigment).rgb,.24);
  float glitter=exp(-abs(ray.x)*7./(.24+depth))*smoothstep(-.22,.91,swell+.27*chop);
  water+=glitter*(.46+.76*wind)*vec3(.53,.32,.18);
  float offshore=smoothstep(waterline,waterline+.085,q.y);
  ink=mix(ink,water,offshore);
  ink=mix(ink,vec3(1.,.88,.68),rays*.31*(1.-focus*.38));
  ink+=exp(-length(ray)*23.)*vec3(.22,.15,.085);
`;

const interval=160;
const ease=v=>{const x=Math.min(1,Math.max(0,v));return x*x*(3-2*x);};
const centre=i=>i*interval+20*Math.sin(i*Math.PI*.5);
const seam=i=>(centre(i)+centre(i+1))*.5;
function indexAt(x){
  const i=Math.round(x/interval);
  return x<seam(i-1)?i-1:x>seam(i)?i+1:i;
}
const dx=(i,t)=>4.5*Math.sin(t*.40+i*1.47);
const deck=(i,t)=>492+13*Math.sin(i*.65)+3.6*Math.sin(t*.84+i*1.18);

export function createIceSea(stage,gpu=false){
  const textures=stage.textures;
  const wake=stage.brush(260,30,c=>{
    for(let i=0;i<4;i++){
      c.beginPath();c.ellipse(130,13,121-i*17,8-i*.8,0,.03,Math.PI*.98);
      c.strokeStyle=['#a2dbd7aa','#b3dcdf99','#e9ededcc','#92becebb'][i];c.lineWidth=1.5;c.stroke();
    }
  });
  const wakes=Array.from({length:3},()=>stage.sprite(wake,.5,.5));
  const spray=stage.brush(8,12,c=>{
    c.fillStyle='#e7faf9';c.beginPath();c.ellipse(4,6,2.4,4.1,-.28,0,Math.PI*2);c.fill();
  });
  const drops=bergsIndex=>Array.from({length:8},(_,j)=>{
    const particle=stage.sprite(spray,.5,.5);
    particle.rotation=Math.sin(j*2.4+bergsIndex);return particle;
  });
  const splashes=[drops(0),drops(1),drops(2)];
  const reflections=Array.from({length:3},()=>textures.slice(0,3).map(tex=>stage.sprite(tex,.5,.88)));
  const bergs=Array.from({length:3},()=>textures.slice(0,3).map(tex=>stage.sprite(tex,.50,.88)));
  const floes=Array.from({length:gpu?18:0},()=>stage.sprite(textures[3],0,.43));
  function gpuFloes(scroll,unit,w,top,focus,tint){
    const first=Math.floor(scroll/interval)-2;
    const count=Math.ceil(w*unit/interval)+5;
    for(let n=0;n<Math.max(count,floes.length);n++){
      const i=first+n, variant=(i%3+3)%3;
      const tile=floes[n]??(floes[n]=stage.sprite(textures[3+variant],0,.43));
      tile.visible=n<count&&focus<.995;
      if(!tile.visible)continue;
      tile.texture=textures[3+variant];
      tile.width=(seam(i)-seam(i-1)-8)/unit;
      tile.height=(102+14*Math.cos(i*1.41))/unit;
      tile.position.set((seam(i-1)+4+dx(i,time)-scroll)/unit,(deck(i,time)-top)/unit);
      tile.tint=tint;tile.alpha=1-focus;
    }
  }
  let time=0, layer;
  const visible=new Map();
  // Centre-to-centre distances match the journey stops. Blend across the
  // narrow straits so a step transfers continuously onto the next floe.
  function sample(x,fn){
    const i=indexAt(x), offset=x-centre(i), direction=Math.sign(offset);
    const u=direction?offset/Math.abs(centre(i+direction)-centre(i)):0;
    return fn(i,time)+(fn(i+Math.sign(u),time)-fn(i,time))*.5*ease((Math.abs(u)-.33)/.17);
  }
  function drawFloes(scroll,unit,w){
    if(!layer)return;
    const first=Math.floor(scroll/interval)-2,last=Math.ceil((scroll+w*unit)/interval)+2;
    for(const [i,tile] of visible)if(i<first||i>last){tile.remove();visible.delete(i);}
    for(let i=first;i<=last;i++){
      let tile=visible.get(i);
      if(!tile){
        tile=document.createElement('canvas');tile.width=360;tile.height=184;
        const variant=(i%3+3)%3;
        tile.getContext('2d').drawImage(textures[3+variant].source.resource,0,0,360,184);
        tile.style.width=(seam(i)-seam(i-1)-8)+'px';
        tile.style.height=(102+14*Math.cos(i*1.41))+'px';layer.append(tile);visible.set(i,tile);
      }
      tile.style.transform='translate3d('+(seam(i-1)+4+dx(i,time)).toFixed(2)+'px,'+
        (deck(i,time)-parseFloat(tile.style.height)*.43).toFixed(2)+'px,0)';
    }
  }
  return {
    mount(host){if(gpu)return;layer=document.createElement('div');layer.className='T';host.append(layer);},
    x:x=>x+sample(x,dx), y:x=>sample(x,deck),
    step(x){
      const i=indexAt(x), gap=Math.min(Math.abs(x-seam(i)),Math.abs(x-seam(i-1)));
      return 13*ease(1-gap/28);
    },
    draw(t,scroll,unit,w,h,shore,focus,top=0,tint=0xffffff){
      time=t;
      for(const [i,parts] of bergs.entries()){
        const size=Math.max(h*.30,w*.24)*[.73,1.10,1.38][i];
        const span=w+size*2.2;
        const cycle=[.24,.49,.80][i]+t*(.014+i*.002);
        const phase=cycle-Math.floor(cycle);
        const split=ease((phase-[.27,.514,.91][i])/.048);
        const x=phase*span-size*1.1-w*(.035+i*.028)*scroll/(1800+Math.max(0,scroll));
        const y=h*shore*(.59+i*.15)+Math.sin(t*.75+i)*h*.0025;
        wakes[i].position.set(x,y+size*.002);wakes[i].width=size*(.87+.34*split);wakes[i].height=size*.072;
        for(const [j,drop] of splashes[i].entries()){
          const age=(split-.12-(j%4)*.045)*2.1;
          drop.visible=age>0&&age<1;
          if(drop.visible){
            const side=j%2?1:-1;
            drop.position.set(x+side*size*(.16+age*(.07+j*.012)),y-size*.21*age*(1.-age));
            drop.scale.set(size/540);drop.alpha=(1-age)*.9;
          }
        }
        for(const [j,part] of parts.entries()){
          const side=j-1, swing=split*side;
          part.width=size;part.height=size*[.29,.43,.50][i];
          part.position.set(x+swing*size*(.20+.019*Math.sin(t*.75+j)),y+split*(side?size*.034:0));
          part.rotation=swing*(.091+.029*Math.sin(t+i));
          const reflection=reflections[i][j];
          reflection.position.copyFrom(part.position);
          reflection.scale.set(part.scale.x,-part.scale.y*.38);reflection.rotation=-part.rotation;
          reflection.alpha=.19;reflection.tint=0x9dc7d4;
          part.tint=tint;
          part.alpha=(.82+i*.073)*(1-.16*focus);
        }
      }
      if(gpu)gpuFloes(scroll,unit,w,top,focus,tint);else drawFloes(scroll,unit,w);
    }
  };
}

export function iceLandings({el,paths,deco,layout}){
  paths.replaceChildren();paths.setAttribute('opacity','1');deco.replaceChildren();
  const {xs,dw,base,hx,hy,hs,tall}=layout;
  function patch(x,y,w,h,i){
    el('image',{href:iceArt[3+i%3],x:x-w*.5,y:y-h*.46,width:w,height:h,preserveAspectRatio:'none'},paths);
  }
  xs.forEach((x,i)=>{
    patch(x,base,dw*1.85,dw*.58,i);
    patch(x*.63+hx*.37,base*.57+hy*.43,dw*.80,dw*.29,i+1);
  });
  patch(hx+(tall?28:-26)*hs,hy,hs*340,hs*106,0);
}

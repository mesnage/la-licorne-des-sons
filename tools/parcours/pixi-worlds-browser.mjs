/* Run against npm run dev with Playwright available to Node.
 * node tools/parcours/pixi-worlds-browser.mjs http://localhost:8080 [/path/to/chrome]
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { PAINTED_WORLDS } from '../../js/meadow/themes.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const origin = process.argv[2] || 'http://localhost:8080';
const browser = await chromium.launch({ executablePath: process.argv[3], headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

async function readingRound(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: width === 390 ? 'reduce' : 'no-preference' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const ready = () => page.waitForFunction(() => window.__parcours.run?.adv && !window.__parcours.run.walking &&
    !window.__parcours.run.locked && document.querySelector('#pChoices').children.length);
  async function answerHere(){
    const [answer,index] = await page.evaluate(() => [window.__parcours.step().answer, window.__parcours.round().index]);
    await page.locator(`[data-id="${answer}"]`).first().click();
    await page.waitForFunction(i => window.__parcours.round().index !== i, index);
  }
  async function pick(habitat, renderer) {
    await page.locator('#btnWorld').click();
    await page.locator(`.p-world-option[data-habitat="${habitat}"]`).click();
    // Wait for the actual frame swap and fade, including retiring the previous world.
    await page.waitForFunction(({habitat, renderer}) => {
      const frames = document.querySelectorAll('#pWorld iframe');
      const scene = frames[0]?.contentWindow.meadowScene?.state();
      return frames.length === 1 && scene?.habitat === habitat && scene.renderer === renderer;
    }, {habitat, renderer});
  }
  try {
    await page.goto(origin + '/index.html?debug&voiced&fast');
    await page.locator('#setupStart').click();
    await page.waitForFunction(() => document.body.dataset.pscreen === 'screenHome');
    await page.evaluate(() => {
      window.__parcours.store.update(p => { p.welcomed=true; p.demoDone=true; p.helpHinted=true; p.settings.limit=999; });
      window.__parcours.training();
    });
    await page.locator('.tr-card[data-list="voyelles"]').click();
    await ready();
    for(const habitat of ['clouds','peluches','desert','forest','jungle','beach','prehistoric','moon','ice']){
      await pick(habitat,'pixijs-8');
      await ready();
      await answerHere();
      await ready();
    }
    await pick('forest','pixijs-8');
    if(width===1024){
      await pick('jungle','pixijs-8');
      while(await page.evaluate(() => window.__parcours.round().index)<10){
        await ready();
        const i=await page.evaluate(() => window.__parcours.round().index);
        await page.evaluate(() => window.__parcours.correct());
        await page.waitForFunction(i => window.__parcours.round().index !== i,i);
      }
      await page.waitForFunction(() => window.__parcours.world?.state().habitat==='beach' &&
        window.__parcours.world.state().renderer==='pixijs-8' && document.querySelectorAll('#pWorld iframe').length===1);
      console.log('tenth crystal · portal from the PixiJS jungle to the PixiJS beach');
      const fable=await browser.newPage({viewport:{width,height}});
      try{
        await fable.goto(origin+'/index.html?debug&voiced&fast');
        await fable.locator('#setupStart').click();
        await fable.waitForFunction(()=>document.body.dataset.pscreen==='screenHome');
        await fable.evaluate(()=>{
          window.__parcours.store.update(p=>{p.welcomed=true;p.demoDone=true;p.helpHinted=true;p.settings.limit=999;});
          window.__parcours.start(52);
        });
        await fable.waitForFunction(() => window.__parcours.worldReady &&
          window.__parcours.world.state().habitat==='beach' &&
          window.__parcours.world.state().renderer==='pixijs-8' &&
          document.body.dataset.pscreen==='screenMission');
        console.log('mission 52 · the Fables route uses the PixiJS beach');
      }finally{await fable.close();}
    }
    await pick('candy','pixijs-8');await ready();await answerHere();await ready();
    await pick('meadow','pixijs-8');
    await ready();
    await answerHere();
    assert.deepEqual(errors, []);
    console.log(`${width} × ${height} · answered in the painted meadow, among the clouds, in the nursery, in the candy village, in the desert, in the forest, in the jungle, on the beach, in the dinosaur valley, on the Moon, and on the ice floes`);
  } finally { await page.close(); }
}

function travelsOnPaint(){
  for(const name of ['paillette','momo']){
    const actor=document.querySelector('[data-road-traveller="'+name+'"]');
    const {e:x,f:y}=actor.getScreenCTM();
    const tile=[...document.querySelectorAll('[data-painted-road] .T canvas')].find(tile=>{
      const r=tile.getBoundingClientRect();
      return x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom;
    });
    if(!tile)return false;
    const r=tile.getBoundingClientRect();
    const {data}=tile.getContext('2d').getImageData(Math.floor((x-r.left)*tile.width/r.width),
      Math.floor((y-r.top)*tile.height/r.height),1,1);
    if(data[3]<225)return false;
  }
  return true;
}

async function checkPlushRoom(page){
  const result=await page.evaluate(async()=>{
    const {createPlush}=await import('./js/pixi-plush/game.js');
    const {roomLayout}=await import('./js/pixi-plush/layout.js');
    const width=840,height=680,shift=64;
    const host=document.createElement('div');
    host.style.cssText='position:fixed;left:-2000px;top:0;width:840px;height:680px';
    document.body.append(host);
    const room=await createPlush(host,false,{});
    try{
      const capture=document.createElement('canvas');capture.width=width;capture.height=height;
      const ctx=capture.getContext('2d',{willReadFrequently:true});
      const read=()=>{
        ctx.drawImage(host.querySelector('canvas'),0,0,width,height);
        return ctx.getImageData(0,0,width,height).data;
      };
      const pose={unit:1,top:0,scroll:0,dt:0,hero:{x:320,moving:false}};
      room.draw(pose);const first=read();
      pose.scroll=shift;room.draw(pose);const truck=read();
      function difference(a,b,offset,x0,x1,y0,y1){
        let sum=0,count=0;
        for(let y=y0;y<y1;y+=2)for(let x=x0;x<x1;x+=2){
          const index=(y*width+x)*4;
          for(let c=0;c<3;c++)sum+=Math.abs(a[index+offset*4+c]-b[index+c]);
          count+=3;
        }
        return sum/count;
      }
      const rows=[126,roomLayout.skirting-3,roomLayout.rail,503,645];
      const drift=rows.map(y=>difference(first,truck,shift,8,width-shift-8,y,y+8));
      pose.dt=1/12;
      for(let i=0;i<18;i++)room.draw(pose);
      const moving=read();
      const taps=[[773,169],[278,650],[440,637],[759,592]].map(([x,y])=>room.herd.poke(x-shift,y));
      room.draw({...pose,question:true,dt:0});
      const duringQuestion=room.herd.poke(773-shift,169);
      return {drift,taps,duringQuestion,train:difference(truck,moving,0,122,525,roomLayout.rail-51,roomLayout.rail)};
    }finally{room.destroy();host.remove();}
  });
  assert.ok(result.drift.every(d=>d<1.6),'the painted wall, baseboard, railway, rug and furniture register during a camera truck');
  assert.deepEqual(result.taps,['wheel','ball','top','horse'],'moving toys respond in room coordinates');
  assert.equal(result.duringQuestion,null,'the puppet theatre keeps the answer area clear');
  assert.ok(result.train>2,'the wooden train moves on the rail while the camera is parked');
}

async function checkMeadowWildlife(page){
  const samples=await page.evaluate(async()=>{
    const {createRoute}=await import('./js/meadow/route.js');
    const {paintedGround,paintedRoadWidth}=await import('./js/pixi-worlds/route.js');
    const route=createRoute('meadow',paintedGround),species=new Set();
    let worst=0,walkerLift=0;
    for(const halt of [0,1,3,7,10]){
      window.meadowScene.reset(10,halt);
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      for(const actor of document.querySelectorAll('#worldA [data-species]')){
        const name=actor.dataset.species;
        if(!['rabbit','roe-deer','hedgehog'].includes(name)||actor.style.display==='none')continue;
        const pos=new window.DOMMatrix(actor.style.transform);
        const verge=route.y(pos.e)-paintedRoadWidth(pos.e)*.63;
        // Front to back, the grassy lane is 20 units deep. Young animals stand six units nearer.
        worst=Math.max(worst,verge-20-pos.f,pos.f-verge-6);
        if(name!=='rabbit')walkerLift=Math.max(walkerLift,Math.abs(new window.DOMMatrix(actor.lastElementChild.style.transform).f));
        species.add(name);
      }
    }
    window.meadowScene.reset(10,0);
    return {species:[...species].sort(),worst,walkerLift};
  });
  assert.deepEqual(samples.species,['hedgehog','rabbit','roe-deer']);
  assert.ok(samples.worst<.05,'meadow wildlife stands on its verge at every sampled halt');
  assert.ok(samples.walkerLift<.05,'the deer and hedgehog keep contact with the grass');
}

async function checkForestPerch(page){
  const first=await page.evaluate(()=>window.meadowScene.pokeTargets().animal);
  const tap=async box=>{
    const hit=await page.evaluate(b=>window.meadowScene.poke(b.x+b.width*.5,b.y+b.height*.5),box);
    assert.equal(hit?.species,box.species);
  };
  await tap(first);
  await page.waitForFunction(origin=>{
    const b=window.meadowScene.pokeTargets().animal;
    return b?.species===origin.species&&b.y<origin.y-origin.height*.48;
  },first);
  await page.waitForFunction(origin=>{
    const b=window.meadowScene.pokeTargets().animal;
    return b?.species===origin.species&&b.x>origin.x+origin.width*.8&&b.y>origin.y-origin.height*.4;
  },first);
  await page.waitForTimeout(220);
  await tap(await page.evaluate(()=>window.meadowScene.pokeTargets().animal));
  await page.waitForFunction(origin=>{
    const b=window.meadowScene.pokeTargets().animal;
    return b?.species===origin.species&&Math.abs(b.x-origin.x)<1&&Math.abs(b.y-origin.y)<1;
  },first);
}

async function checkEveryWorld(){
  const page=await browser.newPage({viewport:{width:1024,height:666}});
  try{
    // Cloudflare serves scene.html at /scene. Keep that address in the browser while serving the local HTML.
    await page.route(url=>url.pathname===new URL('scene',origin+'/').pathname,async route=>{
      const response=await route.fetch({url:origin+'/scene.html'+new URL(route.request().url()).search});
      await route.fulfill({response});
    });
    for(const {habitat} of PAINTED_WORLDS){
      const errors=[];
      const onError=error=>errors.push(error.message);
      const onConsole=message=>{if(message.type()==='error')errors.push(message.text());};
      page.on('pageerror',onError);page.on('console',onConsole);
      await page.goto(origin+'/scene?scene&pixi&habitat='+habitat);
      const state=await page.evaluate(async () => (await window.meadowSceneReady).state());
      assert.equal(state.renderer,'pixijs-8',habitat);
      await page.waitForFunction(()=>window.meadowScene.clock()>1);
      // The valley and polar strait both draw their walking surfaces in Pixi.
      const gpuRoad=state.road==='gpu';
      assert.equal(gpuRoad,['meadow','clouds','peluches','candy','desert','forest','jungle','beach','prehistoric','moon','ice','fairy'].includes(habitat),habitat+' · road renderer');
      if(gpuRoad){
        assert.equal(await page.evaluate(()=>document.querySelectorAll('[data-painted-road] .T canvas').length),0,habitat+' · no baked road');
        assert.match(String(await page.evaluate(()=>window.meadowScene.pokeTargets().animal?.species)),habitat==='candy'?/gingerbread/:habitat==='meadow'?/rabbit|hedgehog|roe-deer|bee|butterfly/:habitat==='clouds'?/swallow|swift|crane|albatross|eagle/:habitat==='peluches'?/teddy-|plush-bunny/:habitat==='desert'?/fennec|camel|tortoise|meerkat|jerboa/:habitat==='jungle'?/hornbill|river-dolphin/:habitat==='beach'?/shore-crab|sea-turtle|sandpiper|hermit-crab|harbor-seal/:habitat==='forest'?/scarlet-macaw|blue-and-yellow-macaw/:habitat==='moon'?/moon-|star-fox|comet-owl/:habitat==='fairy'?/unicorn|pegasus|dragon|phoenix|jackalope/:habitat==='ice'?/penguin|fox|bear|walrus|owl/:/saurus|triceratops|parasaurolophus/,'the wildlife has tap targets');
      }
      else assert.ok(await page.evaluate(travelsOnPaint),habitat+' · painted surface under both characters');
      if(habitat==='meadow')await checkMeadowWildlife(page);
      if(habitat==='forest')await checkForestPerch(page);
      if(habitat==='peluches')await checkPlushRoom(page);
      if(habitat==='jungle'){
        const encounter=await page.evaluate(async()=>{
          const {createJungle}=await import('./js/pixi-jungle/jungle.js');
          const view=document.createElement('div');
          view.style.cssText='position:fixed;left:-1200px;width:800px;height:600px';
          document.body.append(view);
          let jungle;
          try{
            jungle=await createJungle(view,false);
            const perch=()=>jungle.herd.targets().find(t=>t.species==='hornbill');
            const bird=perch();
            const tapped=jungle.herd.poke(bird.x+bird.width*.5,bird.y+bird.height*.5);
            jungle.draw({dt:.32});
            const lift=perch().y-bird.y;
            jungle.draw({dt:.14,scroll:80});
            const travel=bird.x-perch().x;
            for(let i=0;i<32;i++){
              jungle.draw({dt:.18});
              const box=jungle.herd.targets().find(t=>t.species==='river-dolphin');
              if(box)return {tapped,lift,travel,dolphin:jungle.herd.poke(box.x+box.width*.5,box.y+box.height*.5)};
            }
          }finally{jungle?.destroy();view.remove();}
        });
        assert.equal(encounter.tapped,'hornbill');
        assert.equal(encounter.lift,0,'the hornbill stays on the cap when tapped');
        assert.equal(encounter.travel,80,'the post and bird share the deck camera');
        assert.equal(encounter.dolphin,'river-dolphin','a breaching dolphin responds to a tap');
      }
      if(habitat==='beach'){
        const soles=page.locator('[data-surf-contact]');
        assert.equal(await soles.count(),4,'the four hooves sample the tidal wash');
        await page.waitForFunction(()=>[...document.querySelectorAll('[data-surf-contact]')].some(g=>Number(g.getAttribute('opacity'))>.45));
        await page.waitForFunction(()=>[...document.querySelectorAll('[data-surf-contact]')].every(g=>Number(g.getAttribute('opacity'))===0));
      }
      await page.evaluate(()=>{window.travel=window.meadowScene.moveTo(1);});
      await page.waitForFunction(()=>window.meadowScene.state().moving&&
        Math.abs(window.meadowScene.state().position.x-640)<45);
      if(habitat==='jungle')assert.equal(await page.locator('body').getAttribute('data-crossing'),'rope');
      if(!gpuRoad)assert.ok(await page.evaluate(travelsOnPaint),habitat+' · painted surface under both characters mid-crossing');
      await page.evaluate(async ()=>{await window.travel;window.meadowScene.setRoadChoices(3,true);});
      assert.equal(await page.evaluate(() => window.meadowScene.roadLayout().length),3,habitat);
      if(['forest','desert','peluches'].includes(habitat)){
        const species=habitat==='forest'?'blue-and-yellow-macaw':habitat==='peluches'?'teddy-panda':'jerboa';
        await page.evaluate(()=>{window.meadowScene.setRoadChoices(0,true);window.meadowScene.reset(10,10);});
        await page.waitForFunction(name=>window.meadowScene.pokeTargets().animal?.species===name,species);
        const response=await page.evaluate(()=>{
          const scene=window.meadowScene,owl=scene.pokeTargets().animal;
          return scene.poke(owl.x+owl.width*.5,owl.y+owl.height*.6);
        });
        assert.equal(response?.species,species,'the final clearing responds to a tap');
      }
      assert.deepEqual(errors,[],habitat+': '+errors.join(' | '));
      page.off('pageerror',onError);page.off('console',onConsole);
      console.log(habitat+' · GPU, grounded crossing, doors');
    }
  }finally{await page.close();}
}

try {
  await checkEveryWorld();
  for (const [w,h] of [[1024,768],[390,844],[844,390]]) await readingRound(w,h);
  for (const mode of ['classic', 'missing texture', 'no WebGL']) {
    const page = await browser.newPage();
    let pixiRequested = false;
    page.on('request', r => { if (r.url().endsWith('pixi.min.mjs')) pixiRequested = true; });
    if (mode === 'missing texture') await page.route('**/bromeliad.webp', r => r.abort());
    if (mode === 'no WebGL') await page.addInitScript(() => {
      const proto = window.HTMLCanvasElement.prototype, original = proto.getContext;
      proto.getContext = function(type, ...rest) { return type.includes('webgl') ? null : original.call(this,type,...rest); };
    });
    await page.goto(origin + '/scene.html?scene&habitat=jungle' + (mode === 'classic' ? '' : '&pixi'));
    const renderer = await page.evaluate(async () => (await window.meadowSceneReady).state().renderer);
    assert.equal(renderer, 'painted-canvas');
    if(mode!=='missing texture'){
      await page.goto(origin+'/scene.html?scene&habitat=beach'+(mode==='classic'?'':'&pixi'));
      assert.equal(await page.evaluate(async () => (await window.meadowSceneReady).state().renderer),'painted-canvas');
    }
    assert.equal(pixiRequested, mode !== 'classic');
    console.log(mode + ' · original jungle available');
    await page.close();
  }
} finally { await browser.close(); }

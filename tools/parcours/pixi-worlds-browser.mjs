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
    for(const habitat of ['jungle','beach','prehistoric']){
      await pick(habitat,'pixijs-8');
      await ready();
      const [answer,index] = await page.evaluate(() => [window.__parcours.step().answer, window.__parcours.round().index]);
      await page.locator(`[data-id="${answer}"]`).first().click();
      await page.waitForFunction(i => window.__parcours.round().index !== i, index);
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
    assert.deepEqual(errors, []);
    console.log(`${width} × ${height} · answered in the jungle, on the beach, and in the dinosaur valley`);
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

async function checkEveryWorld(){
  const page=await browser.newPage({viewport:{width:1024,height:666}});
  try{
    for(const {habitat} of PAINTED_WORLDS){
      const errors=[];
      const onError=error=>errors.push(error.message);
      const onConsole=message=>{if(message.type()==='error')errors.push(message.text());};
      page.on('pageerror',onError);page.on('console',onConsole);
      await page.goto(origin+'/scene.html?scene&pixi&habitat='+habitat);
      const state=await page.evaluate(async () => (await window.meadowSceneReady).state());
      assert.equal(state.renderer,'pixijs-8',habitat);
      await page.waitForFunction(()=>window.meadowScene.clock()>1);
      assert.ok(await page.evaluate(travelsOnPaint),habitat+' · painted surface under both characters');
      await page.evaluate(()=>{window.travel=window.meadowScene.moveTo(1);});
      await page.waitForFunction(()=>window.meadowScene.state().moving&&
        Math.abs(window.meadowScene.state().position.x-640)<45);
      assert.ok(await page.evaluate(travelsOnPaint),habitat+' · painted surface under both characters mid-crossing');
      await page.evaluate(async ()=>{await window.travel;window.meadowScene.setRoadChoices(3,true);});
      assert.equal(await page.evaluate(() => window.meadowScene.roadLayout().length),3,habitat);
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

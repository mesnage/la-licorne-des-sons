/* Run against npm run dev with Playwright available to Node.
 * node tools/parcours/kingdom-browser.mjs http://localhost:8080 [/path/to/chrome]
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium }=createRequire(import.meta.url)('playwright');
const origin=process.argv[2]||'http://localhost:8080';
const browser=await chromium.launch({executablePath:process.argv[3],headless:true,
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});

async function roadContact(page){
  await page.evaluate(()=>window.meadowScene.setPaused(true));
  try{
    const points=await page.evaluate(()=>{
      const actors=['paillette','momo'].map(name=>document.querySelector('[data-road-traveller="'+name+'"]'));
      const pose=actors[0].transform.baseVal.getItem(0).matrix;
      if(Math.abs(pose.f-window.meadowScene.state().position.y)>.07)return [];
      return actors.map(node=>{const m=node.getScreenCTM();return [Math.floor(m.e),Math.floor(m.f)];});
    });
    if(points.length!==2)return false;
    const pixels=await page.screenshot({style:'#view > :not(.pixi-landscape){visibility:hidden!important}',scale:'css'});
    return await page.evaluate(async({data,points})=>{
      const image=document.createElement('img');image.src='data:image/png;base64,'+data;await image.decode();
      const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
      const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
      return points.every(([x,y])=>{
        const [r,g,b]=ctx.getImageData(x,y,1,1).data;
        return r>150&&r>g+3&&g>b+6;
      });
    },{data:pixels.toString('base64'),points});
  }finally{await page.evaluate(()=>window.meadowScene.setPaused(false));}
}

async function checkCrossing(width,height,reducedMotion='no-preference'){
  const page=await browser.newPage({viewport:{width,height},reducedMotion});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  try{
    await page.goto(origin+'/scene.html?scene&pixi&habitat=fairy');
    assert.equal(await page.evaluate(async ()=>(await window.meadowSceneReady).state().renderer),'pixijs-8');
    await page.waitForFunction(()=>window.meadowScene.clock()>1);
    assert.ok(await roadContact(page),'both travellers stand on painted paving');
    if(reducedMotion==='reduce'){
      assert.ok(await page.evaluate(()=>window.meadowScene.moveTo(1)));
      await page.waitForFunction(()=>!window.meadowScene.state().moving);
    }else{
      for(const [to,returning] of [[1,false],[0,true]]){
        await page.evaluate(({to,returning})=>{window.crossing=window.meadowScene.moveTo(to,{returning});},{to,returning});
        await page.waitForFunction(()=>window.meadowScene.state().moving&&
          Math.abs(window.meadowScene.state().position.x-640)<45);
        assert.ok(await roadContact(page),returning?'both travellers stay on the bridge returning':'both travellers stay on the bridge going out');
        assert.ok(await page.evaluate(()=>window.crossing));
      }
    }
    await page.evaluate(()=>window.meadowScene.setRoadChoices(3,true));
    const slots=await page.evaluate(()=>window.meadowScene.roadLayout());
    assert.equal(slots.length,3);
    assert.ok(slots.every(({x,y,width:dw,height:dh})=>x>=0&&y>=0&&x+dw<=width&&y+dh<=height&&dw>44));
    assert.deepEqual(errors,[]);
    console.log(`${width} × ${height} · grounded feet and accessible doors · ${reducedMotion}`);
  }finally{await page.close();}
}

try{
  await checkCrossing(1280,760);
  await checkCrossing(390,844);
  await checkCrossing(844,390);
  await checkCrossing(390,844,'reduce');
  const page=await browser.newPage({viewport:{width:1024,height:768}});
  await page.goto(origin+'/index.html?debug&voiced&fast');
  await page.locator('#setupStart').click();
  await page.waitForFunction(()=>document.body.dataset.pscreen==='screenHome');
  await page.evaluate(()=>{
    window.__parcours.store.update(p=>{p.welcomed=true;p.demoDone=true;p.helpHinted=true;p.settings.limit=999;});
    window.__parcours.training();
  });
  await page.locator('.tr-card[data-list="voyelles"]').click();
  await page.locator('#btnWorld').click();
  await page.locator('.p-world-option[data-habitat="fairy"]').click();
  const kingdom=()=>window.__parcours.world?.state().habitat==='fairy' &&
    window.__parcours.world.state().renderer==='pixijs-8' && !!document.querySelector('#pChoices').children.length;
  await page.waitForFunction(kingdom);
  const [answer,index]=await page.evaluate(()=>[window.__parcours.step().answer,window.__parcours.round().index]);
  await page.locator(`#pChoices [data-id="${answer}"]`).click();
  await page.waitForFunction(i=>window.__parcours.round().index!==i,index);
  console.log('Treasure wheel · a real answer advanced the round in the kingdom');
  await page.close();
  const fable=await browser.newPage({viewport:{width:1024,height:768}});
  await fable.goto(origin+'/index.html?debug&voiced&fast');
  await fable.locator('#setupStart').click();
  await fable.waitForFunction(()=>document.body.dataset.pscreen==='screenHome');
  await fable.evaluate(()=>{
    window.__parcours.store.update(p=>{p.welcomed=true;p.demoDone=true;p.helpHinted=true;p.settings.limit=999;});
    window.__parcours.start(45);
  });
  // A Fables hook is narration, before the first answer buttons exist.
  await fable.waitForFunction(()=>window.__parcours.worldReady &&
    window.__parcours.world.state().habitat==='fairy' &&
    window.__parcours.world.state().renderer==='pixijs-8' &&
    document.body.dataset.pscreen==='screenMission');
  console.log('Les Fables enchantées · mission 45 uses the new kingdom');
}finally{await browser.close();}

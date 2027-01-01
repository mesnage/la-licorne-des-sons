import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chapterModel } from '../../js/parcours/map.js';
import { atlasModel, atlasSize } from '../../js/parcours/atlas.js';

const content = JSON.parse(readFileSync(new URL('../../content/parcours/parcours-v3.json',import.meta.url)));
function journey(n,rev={}) {
  const done=Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,true]));
  return atlasModel(chapterModel(content,{done,rev},{next:Math.min(n+1,100)}));
}
test('all 100 atlas stones are distinct and in mission order',()=>{
  const {stones}=journey(0);
  assert.deepEqual(stones.map(s=>s.day),Array.from({length:100},(_,i)=>i+1));
  assert.equal(new Set(stones.map(s=>s.point.join(','))).size,100);
});
test('only reached fables wake up, and the castle opens after exactly 100 missions',()=>{
  for(let n=0;n<=100;n++){
    const m=journey(n);
    assert.equal(m.count,n);
    assert.equal(m.awake.filter(Boolean).length,Math.min(10,1+Math.floor(n/10)));
    assert.equal(m.current?.day,n===100?undefined:n+1);
    assert.equal(m.won,n===100);
  }
});
test('completed stones glow gold until both revisions are done',()=>{
  const {stones}=journey(3,{2:{1:true},3:{1:true,2:true}});
  assert.deepEqual(stones.slice(0,5).map(s=>s.light),['gold','gold','green','current','future']);
});
test('atlas shows an eighth of the painting in portrait and landscape',()=>{
  for (const [w,h] of [[370,530],[770,900],[1260,570],[820,270]]) {
    const [x,y]=atlasSize(w,h);
    assert.ok(Math.abs(w*h/(x*y)-1/8)<1e-8);
    assert.ok(x>w && y>h);
  }
});
test('wide atlas keeps the painting at native width where the viewport allows',()=>{
  for (const [w,h] of [[390,680],[1024,710],[1920,970]]) {
    const [x,y]=atlasSize(w,h,false);
    assert.ok(x>=w && y>=h && x<=atlasSize(w,h)[0]);
    assert.ok(x<=Math.max(1536,w,h*1.5));
    assert.equal(x/y,1.5);
  }
});

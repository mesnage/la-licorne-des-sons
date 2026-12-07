import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRoute } from '../js/meadow/route.js';
import { kingdomGround, kingdomSlope, hoofPose } from '../js/pixi-kingdom/road.js';

test('the kingdom route stays continuous at both bridge approaches', () => {
  const route=createRoute('fairy',kingdomGround);
  for(const {center,half} of route.crossings){
    for(const x of [center-half,center+half]){
      assert.ok(Math.abs(route.y(x-.1)-route.y(x+.1))<.1);
      assert.ok(Math.abs(kingdomSlope(route,x-.1)-kingdomSlope(route,x+.1))<.2);
    }
    assert.ok(route.y(center)<kingdomGround(center));
  }
});

test('a planted hoof remains in place and the walk always has support', () => {
  const phases=[0,.24,.50,.74];
  for(let distance=0;distance<73;distance++){
    assert.ok(phases.filter(phase=>hoofPose(distance,phase,1).lift===0).length>=2);
  }
  for(const offset of phases)for(let distance=0;distance<73;distance++){
    const a=hoofPose(distance,offset,1),b=hoofPose(distance+.1,offset,1);
    if(a.lift===0&&b.lift===0)assert.ok(Math.abs(a.x-(.1+b.x))<1e-10);
  }
  for(const phase of phases){
    const hoof=hoofPose(28,phase,0);
    assert.ok(hoof.x===0&&hoof.lift===0);
  }
});

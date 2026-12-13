import {test} from 'node:test';
import assert from 'node:assert/strict';
import {route,trunkPitch,trunkOrigin} from '../js/pixi-canopy/support.js';
import {surfaceSlope,hoofPose} from '../js/pixi-worlds/route.js';

test('forest stance follows the moss through turns, at both character scales',()=>{
  for(const scale of [1,1.24])for(const direction of [1,-1]){
    for(let n=0;n<10*640;n+=7){
      const x=320+n,angle=surfaceSlope(route,x)*Math.PI/180;
      for(const [hip,phase] of [[-32,0],[31,.24],[-32,.5],[31,.74]]){
        const hoof=hoofPose(n/scale,phase,1);
        if(hoof.lift>0)continue;
        const dx=(hip+hoof.x)*direction;
        const offset=route.footOffset(x,dx,angle,scale);
        const footX=x+scale*(dx*Math.cos(angle)-offset*Math.sin(angle));
        const footY=route.y(x)+scale*(dx*Math.sin(angle)+offset*Math.cos(angle));
        assert.ok(Math.abs(footY-route.y(footX))<.01);
      }
    }
  }
});
test('a continuous bough sags between successive parent trees',()=>{
  for(let n=0;n<6;n++){
    const x=trunkOrigin+n*trunkPitch;
    assert.ok(route.y(x+trunkPitch/2)>Math.max(route.y(x),route.y(x+trunkPitch)));
    for(let d=0;d<trunkPitch;d+=8){
      assert.ok(Math.abs(surfaceSlope(route,x+d))<16);
      assert.equal(route.at(x+d),null);
    }
  }
});

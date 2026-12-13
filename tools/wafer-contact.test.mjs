import {test} from 'node:test';
import assert from 'node:assert/strict';
import {route,foot,stroll} from '../js/pixi-candy/wafer.js';

test('gingerbread weight stays over a planted foot in both directions',()=>{
 for(const size of [92,105,118]){
   const last=[];
   for(let i=0;i<1200;i++){
     const {dx,distance}=stroll(i/60,size);
     let grounded=false;
     for(const side of [-1,1]){
       const f=foot(distance,side);
       const planted=f.lift<1e-10;
       const x=dx+f.x*size/134;
       if(planted&&last[side]!=null)assert.ok(Math.abs(last[side]-x)<1e-6);
       last[side]=planted?x:null;
       grounded||=planted;
     }
     assert.ok(grounded);
   }
 }
});

test('each hoof intersects the wafer through ten halts at both scales',()=>{
 for(let x=320;x<6720;x+=7)for(const scale of [1,1.24]){
   const angle=Math.atan((route.y(x+2)-route.y(x-2))/4);
   const c=Math.cos(angle),s=Math.sin(angle);
   for(const dx of [-51,-22,22,51]){
     const down=route.footOffset(x,dx,angle,scale);
     const surface=route.y(x+scale*(dx*c-down*s));
     assert.ok(Math.abs(surface-route.y(x)-scale*(dx*s+down*c))<.001);
   }
 }
});

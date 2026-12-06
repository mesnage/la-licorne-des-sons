// The walking surface comes from route.y. Near ropes pass in front of the travellers.
export function paintJungleBridge({ back, front, half, y, fill, line, oval }) {
  const deck = [];
  const stations = 25;
  for (let i=0; i<=stations; i++) {
    const x = -half + 2 * half * i / stations;
    deck.push([x,y(x)]);
  }
  const ridge = (dy, reverse=false) => (reverse ? [...deck].reverse() : deck)
    .map(([x,h]) => x.toFixed(1)+' '+(h+dy).toFixed(1)).join('L');
  fill(back,'M'+ridge(-13)+'L'+ridge(10,true)+'Z','#997653');
  fill(back,'M'+ridge(10)+'L'+ridge(18,true)+'Z','#574d43');
  line(back,'M'+ridge(10),'#c69665',3);
  const wood=['#b89364','#c49b6a','#ae895f','#caa476','#bc9361'];
  deck.slice(1).forEach(([x,h],i)=>{
    const [prev,ph]=deck[i];
    fill(back,`M${prev+.8} ${ph-13}L${x-.6} ${h-13}l3 22L${prev+4} ${ph+9}Z`,wood[i%wood.length]);
    if(i%3===0) line(back,`M${prev+4} ${ph-7}l2 10`,'#d9b786',1);
  });
  const posts=[-half+5,-half*.34,half*.34,half-5];
  for (const [j,x] of posts.entries()) {
    const h=y(x);
    fill(front,`M${x-4} ${h+12}l-1 -47q4 -5 9 -2l2 47Z`,'#67533e');
    line(front,`M${x-2} ${h-34}l1 39`,'#b99b6f',2);
    for(let k=0;k<3;k++) line(front,`M${x-4} ${h-28+k*2.7}l9 -2`,'#e1c792',1.8);
    if(j===0)continue;
    const px=posts[j-1], ph=y(px), mx=(px+x)*.5;
    for(const dy of [-31,-18]){
      const path=`M${px} ${ph+dy}Q${mx} ${(ph+h)*.5+dy+25} ${x} ${h+dy}`;
      line(front,path,'#65563f',3.3);
      if(dy===-31)line(front,path,'#cfb37e',1.3);
    }
    // A flowering creeper winds along one span. A few papery bells pick up the sunset.
    if(j===2){
      line(front,`M${px} ${ph-30}Q${mx-8} ${h+26} ${x} ${h-27}`,'#546742',2.3);
      for(let k=1;k<7;k++){
        const t=k/8, lx=px+(x-px)*t, ly=(1-t)*(1-t)*(ph-30)+2*t*(1-t)*(h+26)+t*t*(h-27);
        fill(front,`M${lx} ${ly}q-11 -7 -12 0q1 7 12 0Z`,'#79934f');
        if(k%2)oval(front,lx+2,ly+4,2.4,3.8,'#e7ac83');
      }
    }
  }
  for(const x of [-half*.51,half*.51]) {
    const h=y(x);
    fill(back,`M${x-5} ${h+17}h10l-1 35h-7Z`,'#615445');
    line(back,`M${x-15} ${h+53}q14 5 31 0`,'#c7dbc0',1.8);
  }
}

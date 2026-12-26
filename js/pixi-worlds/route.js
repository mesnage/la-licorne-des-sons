const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const round = n => Number(n.toFixed(2));
const noise = x => Math.sin(x * 91.79) * Math.sin(x * 21.17);

// Terrain, camera and the walking rig share the same coordinates.
export const paintedGround = x => 488 + 32 * Math.sin((x - 320) / 245) + 10 * Math.sin(x / 470 + 1.3);
export const paintedRoadWidth = x => 57 + 9 * Math.sin(x / 212);
export const surfaceSlope = (route, x) => Math.atan((route.y(x + 2) - route.y(x - 2)) / 4) * 180 / Math.PI;

export function paintWalkingRoad({el, ground, front, route, width, scenery, dash, speck, style}) {
  const tones=style?.surfaces??['#496950','#a79388','#e6d3bc','#f4e3cd','#e6cad0','#bba79f'];
  const rail=style?.rail??'#9c7590', rope=style?.rope??'#ebd1b3';
  const leaves=style?.grass??'#637d58', bloom=style?.flower;
  const material=style?.material??'stone';
  const volcanic=material==='tuff';
  const sediment=volcanic?dash('#845c4a',3,.63):null;
  const grit=volcanic?speck('#ffdeaa',3,.75):null;
  const pearl=material==='pearl';
  const opal=material==='opal'||pearl;
  const nacre=opal?dash('#ac9bd2',3,.8):null;
  const pitch = 216;
  for (let x = -pitch; x < width; x += pitch) {
    const tile = el('g', {transform: `translate(${x} 0)`}, ground);
    const shape = (a,b) => {
      const row = (edge) => Array.from({length:19}, (_,i) => {
        const d = (pitch + .8) * i / 18, wx=x+d;
        const chip=volcanic?4*Math.sin(wx*.083)+2*Math.sin(wx*.269):0;
        return [round(d),round(route.y(wx) + edge * (paintedRoadWidth(wx)+chip))];
      });
      return 'M' + [...row(a), ...row(b).reverse()].map(pt=>pt.join(' ')).join('L') + 'Z';
    };
    for(const [i,[a,b,opacity]] of [
      [-.85,1.14,.31],[-.72,.97,.99],[-.64,.81,1],[-.59,.04,.82],[.09,.73,.23],[.72,.83,.57]
    ].entries())el('path',{d:shape(a,b),fill:tones[i],opacity},tile);
    if(opal){
      el('path',{d:shape(-.55,.76),fill:nacre,opacity:.23},tile);
      // Luminous inlay lies flush with the walking surface.
      const level=d=>round(route.y(x+d)+.52*paintedRoadWidth(x+d));
      for(let d=0;d<pitch;d+=54){
        el('path',{d:`M${d} ${level(d)}Q${d+26} ${level(d+26)-5} ${d+54} ${level(d+54)}`,
          stroke:'#fff0c4','stroke-width':1.5,fill:'none'},tile);
      }
      const d=108+24*noise(x), y=level(d);
      el('path',{d:`M${d-9} ${y}l9 -3 9 3 -9 3Z`,fill:'#fff6d7',stroke:'#c5a5a8','stroke-width':.85},tile);
    }
    if(volcanic){
      el('path',{d:shape(-.63,.88),fill:sediment,opacity:.36},tile);
      el('path',{d:shape(-.60,.79),fill:grit,opacity:.46},tile);
      for(let j=0;j<9;j++){
        const d=10+j*24, wx=x+d, y=route.y(wx), edge=paintedRoadWidth(wx);
        const rock=y+edge*(.63+.13*noise(wx)), size=8+6*Math.abs(noise(wx+1));
        el('path',{d:`M${d-size} ${rock}l5 -4 10 -2 ${size} 3 -6 5 -11 1Z`,fill:tones[j%2?1:4],opacity:.69},tile);
        el('path',{d:`M${d-size} ${rock}l5 -4 10 -2 5 1Z`,fill:tones[3],opacity:.83},tile);
      }
      // Shallow, alternating three-toed impressions follow the herd across the tuff.
      if(Math.cos(x*.004)>0)for(let j=0;j<3;j++){
        const d=34+j*61, y=route.y(x+d)-13+(j%2)*11;
        el('path',{d:`M${d} ${y}q-5 -2 -5 -5l5 2 3 -5 1 4 5 -2q-1 4 -5 5l-2 2Z`,
          fill:tones[1],opacity:.50},tile);
      }
    }
    // Dry brush and pale, hand-set paving stones. Shared tile edges use the same height.
    for(let i=0;i<33;i++){
      const d=5+i*6.4, wx=x+d, y=route.y(wx), edge=paintedRoadWidth(wx);
      const n=noise(wx);
      const yy=y+(n*.57+.11)*edge;
      el('ellipse',{cx:d,cy:round(yy),rx:round(.55+Math.abs(n)*3.1),ry:round(.4+Math.abs(n)*1.6),
        fill:i%3===0?'#ab8b95':'#fff3dc',opacity:i%3===0?.28:.63},tile);
    }
    if(material==='stone'||material==='wood'||material==='quilt'){
      const joints=material==='wood'?8:4;
      for(let i=1;i<joints;i++){
        const d=i*pitch/joints,wx=x+d,y=route.y(wx),n=noise(wx);
        const seam=material==='stone'?`M${d-14} ${round(y-31)}q${round(22+n*10)} 12 23 26l-8 12q-3 12 10 28`:
          `M${d-5} ${round(y-34)}q13 35 9 75`;
        const stroke={d:seam,fill:'none',stroke:tones[1],'stroke-width':material==='wood'?2.1:1.2,opacity:.43};
        if(material==='quilt')stroke['stroke-dasharray']='2 3';
        el('path',stroke,tile);
        if(material==='wood')for(const o of [-22,28])el('circle',{cx:d-5,cy:y+o,r:1.2,fill:tones[3]},tile);
      }
    }
    if(pearl){
      for(const [a,b,col] of [[-.65,-.61,'#fff6b8'],[.76,.81,'#fff0aa'],[.95,1,'#6cfbf7']])
        el('path',{d:shape(a,b),fill:col},tile);
      // Scalloped gilding below the walking surface, clear of the word stones.
      const level=d=>round(route.y(x+d)+.84*paintedRoadWidth(x+d));
      for(let d=0;d<pitch;d+=54){
        const y=level(d), v=level(d+54),mid=(v+y)/2;
        el('path',{d:`M${d} ${y}Q${d+27} ${mid+30} ${d+54} ${v}`,fill:'none',stroke:'#ffe4a3','stroke-width':1.8},tile);
        el('path',{d:`M${d+27} ${mid+12}l4 6 -4 7 -4 -7Z`,fill:'#97ffff',stroke:'#fff8ca'},tile);
      }
      continue;
    }
    for (const sign of [-1,1]) {
      const wx=x+(sign>0?138:42), d=wx-x;
      const foot=route.y(wx)+sign*paintedRoadWidth(wx)*1.04;
      if(material==='quilt'){
        for(let j=0;j<7;j++)el('path',{d:`M${d+j*5-15} ${foot}l2 -3`,stroke:rope,'stroke-width':1.4,opacity:.91},tile);
      }else for(let j=0;j<4;j++){
        const sx=d+j*11-16, sy=foot+5*noise(wx+j);
        const size=.6+Math.abs(noise(wx+j*13))*.55;
        el('path',{d:`M${sx} ${sy}q-5 -9 -2 ${-14*size}m2 ${14*size}q5 -7 8 ${-13*size}`,stroke:leaves,
          'stroke-width':1.5,fill:'none'},tile);
        if(j%2===0)el('ellipse',{cx:sx-2,cy:sy-14*size,rx:3.7*size,ry:2.6*size,fill:bloom??(j?'#ceb2dd':'#edb6c7')},tile);
      }
    }
    if(x>=0&&Math.round(x/pitch)%3===1){
      scenery.castShadow(tile,169,route.y(x+169)-64,19,4);
      const y=route.y(x+169)-64;
      el('path',{d:`M169 ${y}v-37q0 -13 12 -13h11`,stroke:rail,'stroke-width':3,fill:'none'},tile);
      el('path',{d:`M183 ${y-50}q6 -9 12 0l-2 14h-8Z`,fill:'#f8dca8',stroke:'#ad8282','stroke-width':1.5},tile);
      el('ellipse',{cx:189,cy:y-43,rx:9,ry:10,fill:'#fff1bc',opacity:.36},tile);
    }
  }

  if(material==='quilt')return;
  for(const crossing of route.crossings){
    const {center,half}=crossing;
    for(const [offset,layer] of [[-.61,ground],[.79,front]]){
      const segment=el('g',{transform:`translate(${center} 0)`},layer);
      const nail=x=>route.y(center+x)+offset*paintedRoadWidth(center+x);
      const points=Array.from({length:7},(_,i)=>-half+i*(2*half/6));
      for(const [i,x] of points.entries()){
        const y=nail(x);
        el('path',{d:`M${x-4} ${y+3}l1 -25q3 -7 6 0l1 25Z`,fill:rail},segment);
        el('path',{d:`M${x-1} ${y-21}v21`,stroke:'#f1d8d1','stroke-width':1.5},segment);
        if(pearl){
          el('ellipse',{cx:x,cy:y-27,rx:9,ry:9,fill:'#fff8b6',opacity:.28},segment);
          el('circle',{cx:x,cy:y-27,r:4.7,fill:'#fffbdc',stroke:'#dfb469','stroke-width':1.3},segment);
        }
        if(i===0)continue;
        const p=points[i-1], py=nail(p), mid=(p+x)*.5;
        const d=`M${p} ${py-20}Q${mid} ${(py+y)*.5-2} ${x} ${y-20}`;
        el('path',{d,fill:'none',stroke:rail,'stroke-width':3.3},segment);
        el('path',{d,fill:'none',stroke:rope,'stroke-width':1.2},segment);
      }
    }
  }
}

export function hoofPose(distance, offset, strength) {
  const stride=73, stance=.62;
  const phase=((distance/stride+offset)%1+1)%1;
  const swing=clamp((phase-stance)/(1-stance),0,1);
  const reach=phase<stance ? stride*(stance*.5-phase) :
    stride*stance*(swing*swing*(3-2*swing)-.5);
  return {x:reach*strength,lift:Math.sin(Math.PI*swing)**1.5*13*strength};
}

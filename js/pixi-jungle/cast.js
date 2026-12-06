// Glaze the established walking rigs in place. All hinges and interaction bounds still
// belong to the original drawing. Re-use eight ramps for the whole cast.
export function lightCast(el, svg, uni, pal) {
  const defs = el('defs', {}, svg);
  const materials = {
    '#fbf3e4':['#fffbed','#fff0d6','#e0c3ba','#ad99ac'],
    '#ecdcc8':['#f3d9bb','#e0c2ae','#baa4a9','#938c9f'],
    '#e59aa4':['#ffd0b6','#f3a5a4','#ce798e','#986782'],
    '#6fbfb8':['#b2e0c9','#83c9bb','#53a5a4','#507c94'],
    '#e0ad4c':['#fff1ae','#f5cd70','#d99a51','#ae795d'],
    '#c9b2e6':['#f2dcf2','#d3c3e9','#ac9bce','#887ca8'],
    '#f7d76e':['#fff2b0','#ffe091','#eaba5e','#b99066'],
    '#f0a04a':['#ffe096','#f7b564','#dd8c51','#b07459']
  };
  const duskStops = [];
  for (const [flat, colors] of Object.entries(materials)) {
    const id = 'jungle-ink-' + flat.slice(1);
    const gradient = el('linearGradient',{id,x1:'.8',y1:'0',x2:'.18',y2:'1'},defs);
    for (const [i, offset] of [0,.38,.76,1].entries()) {
      const stop=el('stop',{offset,'stop-color':colors[i]},gradient);
      duskStops.push({stop, rgb:[1,3,5].map(at=>parseInt(colors[i].slice(at,at+2),16))});
    }
    for (const actor of [uni,pal]) for (const shape of actor.b.querySelectorAll('[fill="'+flat+'"]')) {
      shape.setAttribute('fill','url(#'+id+')');
    }
  }
  const stroke=(group,d,color,w)=>el('path',{d,fill:'none',stroke:color,'stroke-width':w,'stroke-linecap':'round'},group);
  stroke(uni.tail,'M-45-83Q-72-90-85-60M-48-78Q-69-78-76-60','#ffd7c3',1.8);
  stroke(uni.mane,'M33-141Q9-141 1-119M24-126Q12-121 7-111','#ffe6ab',1.5);
  stroke(uni.head,'M50-136Q57-157 64-171','#fff1bb',1.5);
  stroke(pal.tail,'M-18-32Q-27-37-33-42','#ffeca8',1.6);
  let previous=-1;
  return dusk=>{
    const level=Math.round(dusk*24);
    if(level===previous)return;
    previous=level;
    for(const {stop,rgb} of duskStops){
      const t=level/24;
      const lit=rgb.map((v,i)=>Math.round(v*(1-t*[.12,.17,.09][i])+t*[12,6,14][i]));
      stop.setAttribute('stop-color','rgb('+lit.join(',')+')');
    }
  };
}

export function dressFork({el,svg,paths,deco,doors,live}) {
  paths.setAttribute('opacity', '.36');
  deco.setAttribute('display', 'none');
  const defs=el('defs',{},svg);
  const plants=['#386f55','#579555','#937457'];
  // Reuse the walking rig's lighting ramps on the reverse view.
  for(const node of live.querySelectorAll('[fill^="#"]')){
    const id='jungle-ink-'+node.getAttribute('fill').slice(1);
    if(document.getElementById(id))node.setAttribute('fill','url(#'+id+')');
  }
  for(const [i,palette] of [
    ['#648957','#3f745e','#294f49'],['#9bad67','#6e945b','#436e52'],
    ['#bc9368','#936b55','#654e48']
  ].entries()){
    const id='jungle-fork-'+i;
    const gradient=el('linearGradient',{id,x1:'0',x2:'.3',y1:'0',y2:'1'},defs);
    palette.forEach((value,k)=>el('stop',{offset:k/2,'stop-color':value},gradient));
    for(const door of doors){
      for(const node of door.g.querySelectorAll('[fill="'+plants[i]+'"]'))node.setAttribute('fill','url(#'+id+')');
    }
  }
  for(const {g,dw,dh} of doors){
    for(const dir of [-1,1]){
      const stem=el('g',{transform:`translate(${dir*dw*.5} ${-dh*1.17}) scale(${dir*dw/340} ${dw/340})`},g);
      el('image',{href:'assets/pixi-jungle/split-leaf.webp',width:175,height:92,x:-9,y:-11},stem);
    }
  }
}

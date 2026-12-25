// The glass and the fish share the travellers' transforms, including jumps and turns.
export function reefFriends(el, hero, pal, rear = false) {
  const shape = (g, d, fill, extra = {}) => el('path', {d,fill,...extra}, g);
  const dot = (g,cx,cy,r,fill) => el('circle',{cx,cy,r,fill},g);
  const id = rear ? 'pearl-rear' : 'pearl-side';
  const glass = el('g',{'pointer-events':'none',transform:rear?'translate(0 -112) scale(1.09)':'translate(0 -86)'},hero.b);
  const grad = el('radialGradient',{id},el('defs',{},glass));
  for (const [offset,color,opacity] of [[0,'#c7ffff',0],[.74,'#c7ffff',.04],[.94,'#91eaff',.23],[1,'#fafaff',.65]])
    el('stop',{offset,'stop-color':color,'stop-opacity':opacity},grad);
  el('circle',{r:119,fill:'url(#'+id+')',stroke:'#c2ffff','stroke-width':2.2},glass);
  const shine = el('g',{fill:'none','stroke-linecap':'round'},glass);
  for(const [d,stroke,width] of [
    ['M-100 -48 A111 111 0 0 1 -42 -103','#fff',7],
    ['M-29 -107 L-21 -109','#fff',5],
    ['M24 -112 A115 115 0 0 1 98 -60','#ffd7f8',3],
    ['M110 19 A112 112 0 0 1 39 105','#fff4bd',4],
    ['M-95 53 Q-69 102 -9 110','#91ffff',4]
  ]) shape(shine,d,'none',{stroke,'stroke-width':width});
  dot(glass,-78,-63,5,'#fff');
  // Coral lanternfish with a pearl lure, heart tail and a fan of gold fins.
  pal.b.replaceChildren();
  pal.sh?.setAttribute('visibility','hidden');
  const fish=el('g',{'data-reef-friend':'perle'},pal.b);
  const tail=el('g',{},fish);
  shape(tail,'M-23 0 C-47 -28 -65 -13 -50 0 C-63 17 -44 26 -23 0','#ff929d',{stroke:'#b74076','stroke-width':2});
  shape(tail,'M-27 0 L-49 -9 L-41 0 L-49 10Z','#ffdf84');
  shape(fish,'M-17 -12 Q-24 -39 -2 -32 Q11 -30 16 -18','#ffc567',{stroke:'#c65569','stroke-width':2});
  shape(fish,'M-33 0 C-28 -27 18 -34 30 -9 C48 23 -18 36 -33 0','#ff755d',{stroke:'#973c65','stroke-width':2});
  shape(fish,'M-20 11 Q-1 32 25 14 Q12 4 -20 11','#ffefbc');
  shape(fish,'M0 -21 Q-3 -41 18 -39','none',{stroke:'#ffe98d','stroke-width':2});
  dot(fish,18,-39,8,'#fff59b66');dot(fish,18,-39,5,'#fffcc9');
  for(const [x,y] of [[-18,-7],[-10,-13],[-5,-6]])dot(fish,x,y,2.4,'#ffe7a1');
  const fin=shape(fish,'M0 4 Q-25 -5 -21 14 Q-13 22 0 4','#ffcb59',{stroke:'#d95755','stroke-width':1.6});
  dot(fish,14,-6,9,'white');dot(fish,16,-6,7,'#342352');dot(fish,18,-9,2.7,'white');
  dot(fish,8,6,3,'#ffb8a1');
  shape(fish,'M16 5 Q21 12 27 3','none',{stroke:'#793456','stroke-width':2,'stroke-linecap':'round'});
  const drops=Array.from({length:6},(_,i)=>{
    const g=el('g',{'pointer-events':'none'},hero.g);
    const r=3+i%3*2;
    el('circle',{r,stroke:'#e1ffff',fill:'#8efaff44'},g);
    dot(g,-r*.35,-r*.4,r*.26,'white');
    return g;
  });
  return t=>{
    const {sin}=Math;
    fish.setAttribute('transform','translate(0 '+((rear?-90:-74)+10*sin(2.1*t))+') rotate('+(6*sin(2*t+.8)-5)+')');
    tail.setAttribute('transform','translate(-26 0) scale('+(.88+.21*sin(7*t))+' 1) translate(26 0)');
    fin.setAttribute('transform','rotate('+(18*sin(5*t))+')');
    shine.setAttribute('transform','rotate('+(6*sin(t))+')');
    drops.forEach((g,i)=>{
      const p=(t*.24+i*.167)%1;
      g.setAttribute('transform','translate('+(-43+12*sin(i*7+p*9))+' '+((rear?-237:-198)-190*p)+')');
      g.setAttribute('opacity',sin(p*Math.PI));
    });
  };
}

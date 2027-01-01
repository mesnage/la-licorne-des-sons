// Fixed coordinates in the painting's 1200 × 800 space. Each row follows one fable.
export const trail = [
  [[54,594],[86,608],[109,635],[144,646],[180,634],[215,622],[255,619],[291,629],[320,651],[350,673]],
  [[388,680],[425,667],[465,658],[503,670],[538,687],[576,681],[611,663],[647,654],[682,663],[717,655]],
  [[754,632],[797,616],[842,602],[888,609],[936,615],[987,609],[1031,593],[1065,558],[1068,514],[1043,481]],
  [[1004,464],[963,443],[927,416],[918,376],[937,341],[942,303],[913,283],[873,302],[847,339],[826,372]],
  [[796,402],[757,417],[715,416],[678,400],[637,391],[596,389],[559,367],[527,340],[512,300],[492,265]],
  [[457,249],[417,238],[375,232],[333,240],[294,263],[279,302],[295,340],[328,364],[319,400],[278,418]],
  [[240,432],[198,441],[154,441],[115,429],[79,405],[50,370],[37,330],[42,286],[65,250],[94,219]],
  [[116,185],[128,146],[123,105],[142,69],[183,54],[224,63],[255,91],[274,129],[302,159],[338,179]],
  [[376,190],[415,201],[456,209],[497,201],[537,193],[574,177],[601,148],[610,111],[596,73],[611,39]],
  [[650,32],[689,40],[728,52],[767,70],[798,97],[811,130],[800,167],[782,204],[816,224],[859,218]]
];
const borders = [
  'M0 800V438L89 443 207 457 350 484 380 520 361 591 387 640 367 710 385 800Z',
  'M385 800L367 710 387 640 361 591 380 520 350 484 463 422 580 444 688 468 732 527 762 586 734 650 746 800Z',
  'M746 800L734 650 762 586 732 527 688 468 786 423 883 452 970 476 1041 452 1200 480V800Z',
  'M1200 480L1041 452 970 476 883 452 786 423 810 371 820 318 865 291 984 245 1040 268 1200 233Z',
  'M463 422L487 369 470 313 485 285 399 227 476 186 555 200 603 181 682 224 779 245 865 291 820 318 810 371 786 423 688 468 580 444Z',
  'M207 457L262 399 246 348 260 296 236 235 302 211 399 227 485 285 470 313 487 369 463 422 350 484Z',
  'M0 438V187L86 191 152 184 236 235 260 296 246 348 262 399 207 457 89 443Z',
  'M0 187V0H356L335 78 366 151 399 227 302 211 236 235 152 184 86 191Z',
  'M356 0H636L621 65 640 113 603 181 555 200 476 186 399 227 366 151 335 78Z',
  'M636 0H891L849 98 838 179 797 253 779 245 682 224 603 181 640 113 621 65Z'
];
const castle = 'M891 0H1200V233L1040 268 984 245 865 291 797 253 838 179 849 98Z';
const pins = [[164,493],[540,517],[811,514],[1110,345],[690,302],[396,324],[144,282],[231,148],[487,99],[707,138]];
export const atlasIcon = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M4 13L23 5 41 13 60 6V51L41 59 23 51 4 58Z" fill="#fff9d6" stroke="#98572a" stroke-width="3"/><path d="M23 7V50L41 57V14Z" fill="#9ddccc"/><path d="M11 45C18 14 39 55 48 26" stroke="#9e5323" stroke-width="4" stroke-dasharray="4 4" fill="none"/><path d="M48 9L52 16 60 17 54 23 55 31 48 27 41 31 42 23 36 17 44 16Z" fill="#ffb528" stroke="#a75433" stroke-width="2"/></svg>`;

export function atlasModel(chapters) {
  const stones = chapters.flatMap((chapter,i) => chapter.stones.map((stone,j) => ({
    ...stone, point:trail[i][j], light:stone.green ? 'green' : stone.status === 'done' ? 'gold' : stone.status
  })));
  const count = stones.filter(s => s.status === 'done').length;
  return { stones, count, won:count === 100, current:stones.find(s => s.status === 'current'),
    awake:chapters.map(ch => ch.done > 0 || ch.state === 'current') };
}

const lock = '<path d="M-8 0V-7a8 8 0 0 1 16 0V0" fill="none" stroke="#fff9e0" stroke-width="5"/><rect x="-13" y="-2" width="26" height="19" rx="4" fill="#fff9e0"/><circle cy="6" r="3" fill="#485065"/>';
const star = '<path d="M0 -15L5 -5L16 -4L8 4L10 15L0 10L-10 15L-8 4L-16 -4L-5 -5Z" fill="#fff6ae" stroke="#a46222" stroke-width="2"/>';
// Place Paillette on the free side of each bend, clear of the mission numbers.
export function markerAngle([x,y]) {
  const stones = trail.flat();
  let best = -Infinity, angle = 0;
  for (let a = 0; a < 360; a += 15) {
    const u = x + 44*Math.sin(a*Math.PI/180), v = y - 44*Math.cos(a*Math.PI/180);
    const space = Math.min(u,1200-u,v,800-v,
      ...stones.map(([sx,sy]) => Math.hypot(u-sx,v-sy)-13),
      ...pins.map(([px,py]) => Math.hypot(u-px,v-py)-28));
    if (space > best) { best=space; angle=a; }
    if (space >= 30) break;
  }
  return angle;
}

function painting(model) {
  const angle = model.current ? markerAngle(model.current.point) : 0;
  const {stones,awake,won} = model;
  const colors = {green:'#40df84',gold:'#ffd12e',future:'#abb4c1',current:'#f778b3'};
  const route = arr => arr.map(s => s.point.join(',')).join(' ');
  const path = stones.concat({point:[903,200]},{point:[944,184]},{point:[987,180]});
  const roads = path.slice(1).map((s,i) => {
    const lit = i >= 99 ? won : stones[i].status === 'done';
    return `<polyline points="${route([path[i],s])}" stroke="${lit?'#ffcd52':'#838c9c'}" stroke-width="8"/>`;
  }).join('');
  return `<svg viewBox="0 0 1200 800" xmlns="http://www.w3.org/2000/svg" aria-label="Les dix fables et leurs cent missions">
    <defs>
      <clipPath id="revealed">${borders.map((d,i)=>awake[i]?`<path d="${d}"/>`:'').join('')}${won?`<path d="${castle}"/>`:''}</clipPath>
      <filter id="atlasInk" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
        <feConvolveMatrix order="3" kernelMatrix="0 -1 0 -1 12 -1 0 -1 0" divisor="8" preserveAlpha="true"/>
      </filter>
      <image filter="url(#atlasInk)" id="kingdom" width="1200" height="800" href="assets/parcours/royaume.jpg"/>
      <radialGradient id="shine"><stop stop-color="#fffab4"/><stop offset="1" stop-color="#ffdc49" stop-opacity="0"/></radialGradient>
    </defs>
    <use href="#kingdom" style="filter:grayscale(1)"/>
    <rect width="1200" height="800" fill="#bbc9de" opacity=".37"/>
    <use href="#kingdom" clip-path="url(#revealed)"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="${route(path)}" stroke="#343046" opacity=".55" stroke-width="17"/>
      <polyline points="${route(path)}" stroke="#fffae5" stroke-width="13"/>${roads}
    </g>
    ${stones.map(({day,point,light,status})=>`<g transform="translate(${point})" data-stone="${day}" ${status==='future'?'':`role="button" tabindex="0" aria-label="Mission ${day}, ${light==='green'?'révisée':light==='gold'?'finie':'à jouer'}"`}>
      ${light==='future'?'':'<circle r="26" fill="url(#shine)"/>'}
      <circle cy="2" r="13" fill="#39394e"/><circle r="11.5" stroke="#fffbed" stroke-width="2.5" fill="${colors[light]}"/>
      <ellipse cx="-3" cy="-5" rx="5" ry="2.6" fill="white" opacity=".65"/>
      ${light==='green'?'<path d="M-6 0L-1 5 7 -5" fill="none" stroke="#105436" stroke-width="3"/>':''}
      <text class="day-number" y="5" fill="#20354b" font-size="13" font-weight="600" text-anchor="middle">${day}</text>
      <circle r="18" fill="transparent"/></g>`).join('')}
    ${pins.map(([x,y],i)=>`<g transform="translate(${x},${y})" data-region="${i}" role="button" tabindex="0" aria-label="Fable ${i+1}${awake[i]?'':', verrouillée'}">
      <circle r="26" fill="${awake[i]?'#613d86':'#46536b'}" stroke="${awake[i]?'#ffe899':'#e5e9f1'}" stroke-width="4"/>
      <text text-anchor="middle" y="10" font-size="30" font-weight="600" fill="white">${i+1}</text>
      ${awake[i]?'':`<g transform="translate(21 15) scale(.66)"><circle r="22" fill="#46536b"/>${lock}</g>`}
      <circle r="36" fill="transparent"/></g>`).join('')}
    <g role="button" tabindex="0" data-castle="" aria-label="Château ${won?'ouvert':'verrouillé'}">
      <rect x="920" y="15" width="230" height="218" fill="transparent"/>
      <g transform="translate(1035 176) scale(1.65)"><circle r="22" fill="${won?'#df8a30':'#46536b'}" stroke="#ffe59e" stroke-width="3"/>${won?star:lock}</g>
    </g>
    ${model.current?`<g transform="translate(${model.current.point[0]},${model.current.point[1]})" data-here="" role="button" tabindex="0" aria-label="Rejoindre Paillette">
      <g transform="rotate(${angle})"><g class="beacon"><path d="M-11 -28L0 -12 11 -28" fill="#ffec94"/><circle cy="-44" r="23" fill="#fff7eb" stroke="#ac5478" stroke-width="4"/><image transform="rotate(${-angle} 0 -44)" href="assets/storybook/paillette-peinte.svg" x="-20" y="-64" width="40" height="40"/></g></g></g>`:''}
  </svg>`;
}

// Close-up covers an eighth. The wider view limits enlargement on large screens.
export function atlasSize(width, height, close = true) {
  const scale = Math.max(width/1200, height/800, Math.sqrt(8*width*height/(1200*800)));
  const wide = Math.max(width/1200, height/800, Math.min(1.28, scale));
  const size = close ? scale : wide;
  return [1200*size, 800*size];
}

let activeView;
function panAtlas(view, stage, start, zoom) {
  activeView?.disconnect();
  let close = false;
  let width = 0, height = 0, drag = null, moved = false;
  function centre([x,y]) {
    view.scrollLeft = stage.offsetWidth*x/1200 - width/2;
    view.scrollTop = stage.offsetHeight*y/800 - height/2;
  }
  function fit() {
    if (!view.clientWidth || !view.clientHeight) return;
    const point = width ? [(view.scrollLeft+width/2)*1200/stage.offsetWidth,
      (view.scrollTop+height/2)*800/stage.offsetHeight] : start;
    width=view.clientWidth;
    height=view.clientHeight;
    const [w,h]=atlasSize(width,height,close);
    zoom.hidden = atlasSize(width,height,false)[0] === atlasSize(width,height,true)[0];
    zoom.textContent = close ? '−' : '+';
    zoom.setAttribute('aria-label',close ? 'Voir plus de la carte' : 'Agrandir la carte');
    stage.style.width=w+'px';
    stage.style.height=h+'px';
    centre(point);
  }
  zoom.onclick = () => {
    // When zooming in near the edge, keep the current mission in reach.
    const x = start[0]*stage.offsetWidth/1200 - view.scrollLeft;
    const y = start[1]*stage.offsetHeight/800 - view.scrollTop;
    close = !close;
    fit();
    if (close && x>=0 && x<=width && y>=0 && y<=height) centre(start);
  };
  fit();
  activeView = new ResizeObserver(fit);
  activeView.observe(view);
  // Keep native touch momentum. Capture a mouse only after it moves beyond tap tolerance.
  view.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    moved=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:view.scrollLeft,top:view.scrollTop};
  };
  view.onpointermove = e => {
    if (drag?.id !== e.pointerId) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!moved && Math.hypot(dx,dy)<7) return;
    moved=true;
    if (e.pointerType === 'touch') return;
    if (!view.hasPointerCapture(e.pointerId)) view.setPointerCapture(e.pointerId);
    view.scrollLeft=drag.left-dx;
    view.scrollTop=drag.top-dy;
  };
  view.onpointerup = view.onpointercancel = e => {
    if (drag?.id === e.pointerId) drag=null;
  };
  view.ondragstart = () => false;
  return { centre, dragged:e => moved && e.detail > 0 };
}

export function drawAtlas(root, chapters, visit, celebrate) {
  const model = atlasModel(chapters);
  const { count, won, current, stones, awake } = model;
  const get = selector => root.querySelector(selector);
  const stage = get('.atlas-stage'), view = get('.atlas-window');
  const go = get('#atlasGo'), home = get('#atlasHome');
  get('#atlasCount').textContent = count + ' / 100';
  stage.innerHTML = painting(model);
  const image = get('#kingdom');
  // Request the detailed painting immediately. A fresh offline install has only the miniature.
  image.addEventListener('error', () => image.setAttribute('href','assets/parcours/royaume-mini.jpg'), {once:true});
  const start = current?.point || [1035,176];
  const pan = panAtlas(view,stage,start,get('#atlasZoom'));
  home.setAttribute('aria-label',won?'Retrouver le château':'Retrouver Paillette');
  function action(label,fn) {
    go.querySelector('span').textContent = label;
    go.disabled = !fn;
    go.onclick = fn || null;
  }
  function castleView() {
    pan.centre([1035,176]);
    if (!won) return action(`Encore ${100-count} mission${count===99?'':'s'} pour le château`);

    celebrate();
    action('Bravo ! Les 100 missions sont finies !',()=>visit(100));
  }
  function select(index) {
    const chapter = chapters[index];
    const next = chapter.stones.find(s=>s.status==='current') || chapter.stones[0];

    const title = get('.atlas-caption');
    title.textContent = 'Fable ' + chapter.n + ' · ' + chapter.title;
    if (!awake[index]) return action('Termine la fable ' + index + ' pour y aller');
    action('Fable ' + chapter.n + ' · ' + chapter.done + ' / 10',()=>visit(next.day));
  }
  home.onclick = () => {
    pan.centre(start);
    get('.atlas-caption').textContent = current ? chapters.find(c=>c.state==='current').title : 'Le château de Paillette';
    if (won) action('Entrer au château',castleView);
    else action('Mission ' + current.day,()=>visit(current.day));
  };
  home.onclick();
  stage.onclick = e => {
    if(pan.dragged(e)) return;
    const target = e.target.closest('[data-region],[data-stone],[data-castle],[data-here]');
    if (!target) return;
    if (target.hasAttribute('data-castle')) {
      get('.atlas-caption').textContent = 'Le château de Paillette';
      return castleView();
    }
    if (target.hasAttribute('data-here')) return visit(current.day);
    if (target.hasAttribute('data-region')) return select(Number(target.dataset.region));
    const s = stones[Number(target.dataset.stone)-1];
    if (s.status==='future') return select(Math.floor((s.day-1)/10));
    visit(s.day);
  };
  stage.onkeydown = e => {
    if (e.key==='Enter'||e.key===' ') {
      e.preventDefault();
      e.target.dispatchEvent(new window.MouseEvent('click',{bubbles:true}));
    }
  };
}

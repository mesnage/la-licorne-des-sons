// A continuous painted foreground. Repeat the edges before cropping the tile
// so even the finest fingers of coral survive the seam as the camera travels.
const {sin,cos,PI}=Math;
export function livingGarden(){
  const tile=document.createElement('canvas'), W=1600, H=360;
  tile.width=W*1.5; tile.height=H*1.5;
  const c=tile.getContext('2d');
  c.scale(1.5,1.5);c.lineCap='round';c.lineJoin='round';
  let seed=3819;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  function paint(d,fill,line,width=1){
    const p=new window.Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(p);}
  }
  function dot(x,y,r,h,fill,angle=0){
    c.fillStyle=fill;c.beginPath();c.ellipse(x,y,r,h,angle,0,PI*2);c.fill();
  }
  function wash(x,y,u,v,...colors){
    const a=c.createLinearGradient(x,y,u,v);
    colors.forEach((col,i)=>a.addColorStop(i/(colors.length-1),col));
    return a;
  }
  function stone(r){
    const a=wash(0,-r*.6,5,r*.54,'#338c96','#19446c','#101f49','#0d173c');
    dot(0,0,r,r*.62,a);
    for(let i=0;i<38;i++){
      const x=rand()*1.7-.85,y=rand()*.65-.51;
      if(x*x+3*y*y<.88)dot(x*r,y*r,rand()*5+1,rand()*3+1,i%3?'#0c254c55':'#7dfed62c');
    }
    for(let i=0;i<5;i++){
      const x=(i-2)*r*.31,y=-r*(.58-.024*(i-2)**2);
      dot(x,y,r*.2,r*.05,'#45e2c056',.11*(i-2));
    }
  }
  function kelp(h){
    for(let i=-5;i<=5;i++){
      c.save();c.rotate(i*.158);
      const l=h*(.55+rand()*.5), k=12+rand()*19;
      const d=`M0 0 C${-k} ${-l*.52} ${k} ${-l*.64} 0 ${-l} C${k*1.8} ${-l*.72} 3 ${-l*.47} 0 0`;
      paint(d,wash(0,0,0,-l,'#0e2458',i%2?'#048b90':'#087585',i%2?'#6cffe0':'#44d6cd'),'#b3ffea55');
      paint(`M0 0 Q-5 ${-l*.27} ${k*.38} ${-l*.63}`,null,'#96fcdf70',1.4);
      c.restore();
    }
  }
  function fan(h,color){
    function sprig(l,n){
      const bend=(rand()-.5)*l*.65;
      const d=`M0 2 Q${bend} ${-l*.4} 0 ${-l}`;
      paint(d,null,n>2?'#a53a70':color,n*2.35+2);
      paint(d,null,color,n*1.8+1.6);
      c.translate(0,-l);
      if(!n){dot(0,0,2.1,2.6,'#ffeaba');return;}
      for(const sign of [-1,1]){
        c.save();c.rotate(sign*(.23+rand()*.47));sprig(l*(.64+.23*rand()),n-1);c.restore();
      }
    }
    for(let i=-1;i<=1;i++){
      c.save();c.rotate(i*.65);sprig(h*(i?.23:.33),4);c.restore();
    }
  }
  function tubes(h){
    for(let i=-3;i<=3;i++){
      c.save();c.rotate(i*.15);
      const l=h*(.4+rand()*.6),r=7+rand()*7;
      paint(`M-6 0 Q${-r-4} ${-l*.55} ${-r} ${-l} H${r} Q${r+2} ${-l*.4} 8 0Z`,
        wash(-r,0,r,0,'#742b87','#f78ac7','#b94092','#492776'));
      for(let j=0;j<13;j++)dot(rand()*r*1.45-r*.75,-l*rand(),1.1,1.7,'#ffb4cf99');
      dot(0,-l,r+1,r*.48,'#ffbdc6');dot(1,-l,r*.72,r*.33,'#6a285e');
      dot(0,-l+2,r*.57,r*.19,'#ea7798');c.restore();
    }
  }
  function crystals(h){
    for(let i=-2;i<=2;i++){
      c.save();c.rotate(i*.29);
      const l=h*(1-.18*Math.abs(i))*(.8+rand()*.28),r=9+rand()*5;
      paint(`M-8 0 L${-r} ${-l+18} L0 ${-l} L${r} ${-l+18} L9 0Z`,
        wash(0,-l,2,0,'#dafff3','#58dbee','#7055e1','#34245c'),'#c8fff8',1);
      paint(`M0 ${-l} L${r} ${-l+18} L0 ${-l+25} L${-r} ${-l+18}Z`,'#d7ffff92');
      paint(`M0 ${-l+25} L${r} ${-l+18} L9 0 L0 0Z`,'#3e2e8b6b');
      paint(`M-3 -8 L-5 ${-l+24}`,null,'#ffffffaa',1.5);
      c.restore();
    }
  }
  function plates(){
    for(let i=0;i<7;i++){
      const x=(rand()-.5)*105,y=-65+i*8,r=14+rand()*24;
      dot(x,y+5,r,r*.3,'#932e64');
      dot(x,y,r,r*.25,'#ffc079');
      dot(x,y-1,r*.94,r*.22,wash(x-r,y,x+r,y,'#fa8654','#e34762','#ffaf4e'));
      for(let j=0;j<12;j++)dot(x+(rand()-.5)*r*1.45,y+(rand()-.5)*5,1,.75,'#ffdf84');
    }
  }
  function anemone(h){
    for(let i=0;i<26;i++){
      const x=rand()*h-h/2, y=-rand()*h*.5-h*.26;
      paint(`M0 0 Q${x*1.2} ${y*.4} ${x} ${y}`,null,i%2?'#4399c3':'#184877',4);
      dot(x,y,4,4,i%2?'#76fce0':'#87ceff');
      dot(x-1,y-1,1.6,1.6,'#fffada');
    }
  }
  function starfish(){
    c.rotate(rand()*1.4);
    for(let i=0;i<5;i++){
      c.rotate(PI*.4);
      paint('M-8 1 Q-7 -15 2 -25 Q8 -29 8 -19 L8 1Z','#ff7061');
      for(let j=0;j<4;j++)dot(2,-j*4-7,1.8-j*.28,1.8-j*.28,'#ffdda0');
    }
    dot(0,0,6,6,'#ff9b61');
  }
  function repeat(x,y,render){
    const before=seed;
    for(const dx of [0,x<W/2?W:-W]){
      if(x+dx < -230 || x+dx>W+230)continue;
      seed=before;c.save();c.translate(x+dx,y);render();c.restore();
    }
  }
  for(let i=0;i<32;i++){
    const x=i*50, y=255-42*cos(i*PI/4)-17*sin(i*PI*.75);
    repeat(x,y,()=>{
      if(i%4===0)fan(130+rand()*50,i%8?'#ff756f':'#fd5688');
      if(i%4===1)kelp(100+rand()*88);
      if(i%4===2)tubes(73+rand()*52);
      if(i%4===3)(i%12===3?crystals(117):plates());
    });
  }
  for(let i=0;i<40;i++){
    const y=281-31*cos(i*PI/5)+rand()*25;
    repeat(i*40,y,()=>stone(68+rand()*28));
  }
  for(let i=0;i<50;i++){
    const y=302+rand()*32;
    repeat(i*32,y,()=>{
      if(i%5===1)anemone(48);
      if(i%5===2)kelp(59);
      if(i%10===3)plates();
      if(i%10===8)crystals(58);
      stone(29+rand()*22);
      if(i%9===1)starfish();
    });
  }
  return tile;
}

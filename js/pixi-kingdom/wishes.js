import {kingdomRoute} from './trail.js';

const colours=[0xff99ca,0xffdf84,0x93ffe4,0x80ceff,0xd1a2ff];
function prism(c,hue){
  c.translate(160,270);
  c.scale(2,2);
  const shadow=c.createRadialGradient(0,0,1,0,0,67);
  shadow.addColorStop(0,'#383058a0');shadow.addColorStop(1,'#38305800');
  c.save();c.scale(1,.21);c.fillStyle=shadow;c.fillRect(-70,-70,140,140);c.restore();
  function facet(points,fill){
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
    c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle='#fff9eaba';c.lineWidth=.72;c.stroke();
  }
  for(const [x,a,k] of [[-18,-.43,.68],[18,.53,.74],[0,0,1],[-29,-.97,.38],[20,.84,.42],[-10,-.3,.44],[8,.29,.32]]){
    c.save();c.translate(x,2-k*5);c.rotate(a);c.scale(k,k);
    const g=c.createLinearGradient(-18,-110,16,-2);
    [hue+45,hue,hue-34,hue+16].forEach((v,i)=>g.addColorStop(i/3,'hsl('+v+' 76% '+[94,69,82,42][i]+'%)'));
    facet([[0,-115],[19,-84],[13,-4],[-14,-3],[-19,-87]],g);
    facet([[0,-115],[-19,-87],[-6,-75],[8,-90]],'#ffffff91');
    facet([[8,-90],[19,-84],[13,-4],[5,-26]],'#58419250');
    facet([[-6,-75],[8,-90],[5,-26],[-8,-5]],'#fffcd643');
    facet([[-19,-87],[-6,-75],[-8,-5]],'#fffdff89');
    c.restore();
  }
  for(let i=0;i<38;i++){
    const x=54*Math.sin(i*2.4),y=5*Math.cos(i*4);
    c.beginPath();c.ellipse(x,y-5,4,11,x*.02,0,7);c.fillStyle=i%2?'#537e68':'#90ad64';c.fill();
    c.beginPath();c.arc(x,y-13,2+i%4,0,7);c.fillStyle=['#fff5ce','#ff9fb2','#eac3ff'][i%3];c.fill();
  }
}

export function wishes(stage,light,paintVerge,reduced){
  const gems=[288,192,333,224].map(h=>stage.brush(320,304,c=>prism(c,h)));
  const verge=stage.brush(294,184,paintVerge);
  const sparkle=stage.brush(64,64,c=>{
    c.fillStyle='#fff';c.translate(32,32);c.beginPath();c.moveTo(0,-32);
    for(let i=0;i<4;i++){c.quadraticCurveTo(2,-2,32,0);c.rotate(Math.PI/2);}
    c.fill();
  });
  const beds=Array.from({length:10},(_,i)=>({
    bush:stage.sprite(verge,.5,1),gem:stage.sprite(gems[i%4],.5,270/304),
    glow:stage.sprite(light,.5,.5),star:stage.sprite(sparkle,.5,.5)
  }));
  const arc=Array.from({length:195},(_,j)=>stage.sprite(j%17===0?sparkle:light,.5,.5));
  const petals=Array.from({length:reduced?0:54},()=>stage.sprite(sparkle,.5,.5));
  let active=null,age=2;
  function ignite(b){active=b;age=0;}
  return {
    poke(x,y){
      const b=beds.find(b=>b.gem.visible&&Math.abs(x-b.gem.x)<b.gem.width*.43&&Math.abs(y-b.gem.y+b.gem.height*.35)<b.gem.height*.55);
      if(!b||reduced)return null;
      ignite(b);return 'crystal';
    },
    draw({time,dt,scroll,unit,top,w,h,focus,tint,night,hx,hy,flash}){
      age+=dt;
      for(const [i,b] of beds.entries()){
        const {bush,gem,glow,star}=b;
        const home=485+640*i;
        const wx=home+6400*Math.round((scroll+w*unit*.5-home)/6400);
        const x=(wx-scroll)/unit,y=(kingdomRoute.y(wx)+142-top)/unit;
        const size=(i%2?.76:1)/unit;
        const pulse=.5+.5*Math.sin(time*2.4+i*3);
        bush.position.set(x-131/unit,y+32/unit);
        bush.scale.set(.51/unit);bush.tint=tint;bush.alpha=1-focus;
        gem.visible=star.visible=glow.visible=focus<.97&&x>-130/unit&&x<w+130/unit;
        if(!gem.visible)continue;
        gem.position.set(x,y);gem.scale.set(size*.5);gem.alpha=1-focus;
        star.position.set(x,y-117*size);glow.position.copyFrom(star.position);
        if(flash>.96&&!reduced&&Math.abs(x-hx)<325/unit)ignite(b);
        const power=b===active?Math.max(0,1-age):0;
        glow.tint=colours[i%5];glow.scale.set(size*(1.3+pulse+night+power*2));
        glow.alpha=(.42+.45*night+.13*power)*(1-focus);
        star.scale.set(size*(.22+.25*pulse+.4*power));star.rotation=time*.64;
        star.alpha=1-focus;
      }
      for(const [j,s] of arc.entries()){
        const u=age*.85-Math.floor(j/5)*.017;
        s.visible=!!active&&u>=0&&u<1&&focus<.9;
        if(!s.visible)continue;
        const wave=Math.sin(Math.PI*u),k=j%5;
        s.position.set(active.star.x*(1-u)+hx*u+wave*(142+k*6)/unit,active.star.y*(1-u)+hy*u-wave*(210+k*5)/unit);
        s.scale.set((j%17===0?.34:.53)/unit);s.tint=j%17===0?0xffffff:colours[k];s.alpha=(1-j/200)*(1-focus);
      }
      for(const [i,p] of petals.entries()){
        const z=.23+i%8*.1,a=i*2.4+time*z;
        const x=i*.618+time*.024*z-scroll*z/(w*unit);
        const y=(i*.373+time*.072*z)%1;
        p.position.set((x-Math.floor(x))*w+20*Math.sin(a),y*h);
        p.rotation=a;p.scale.set(z*(.14+.09*night)/unit,z*(.08+.13*Math.abs(Math.sin(a)))/unit);
        p.tint=night>.5?0xffefbb:0xffbbd0;p.alpha=Math.sin(y*Math.PI)*(1-focus);
      }
    }
  };
}

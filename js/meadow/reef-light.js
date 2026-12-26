const {sin,cos,PI}=Math;

// Project light through a periodic ripple field. Where multiple rays converge
// their energy accumulates into fine bright folds, as on a pool floor.
function refraction(){
  const n=384, mask=document.createElement('canvas');
  mask.width=mask.height=n;
  const g=mask.getContext('2d'), data=g.createImageData(n,n);
  const energy=new Float32Array(n*n);
  for(let y=0;y<n*3;y++){
    const v=y*2*PI/(3*n);
    for(let x=0;x<n*3;x++){
      const u=x*2*PI/(3*n);
      const a=sin(5*u+3*v+cos(v*5)),b=sin(7*v-2*u+.8*sin(u*6)),d=sin(8*u-6*v);
      const i=x/3+13*a-6*b+4*d+8*sin(3*u-v),j=y/3+8*a+14*b-3*d;
      const X=Math.floor(i),Y=Math.floor(j),p=i-X,q=j-Y;
      const l=(X+n)%n,r=(l+1)%n,top=(Y+n)%n*n,low=(top+n)%(n*n);
      energy[top+l]+=(1-p)*(1-q);energy[top+r]+=p*(1-q);
      energy[low+l]+=(1-p)*q;energy[low+r]+=p*q;
    }
  }
  energy.forEach((v,i)=>data.data.set([202,255,247,Math.max(0,v-5)*4.5],4*i));
  g.putImageData(data,0,0);
  const fade=g.createLinearGradient(0,n*.34,0,n);
  fade.addColorStop(0,'white');fade.addColorStop(1,'transparent');
  g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,n,n);
  return mask;
}

export function underwaterLight(c,halo,star){
  const mask=refraction();
  return function light(w,h,t,scroll,question){
    const dusk=.5+.5*sin(t*.205-.9);
    const sky=c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#68e6e1');sky.addColorStop(.21,'#079fc5');
    sky.addColorStop(.52,'#08508e');sky.addColorStop(.82,'#112658');sky.addColorStop(1,'#070f31');
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    c.save();
    c.globalAlpha=dusk*.72;
    const night=c.createLinearGradient(0,0,0,h);
    night.addColorStop(0,'#9580e8');night.addColorStop(.43,'#322884');night.addColorStop(1,'#081449');
    c.fillStyle=night;c.fillRect(0,0,w,h);
    c.globalAlpha=1;
    const sun=w*(.54+.19*sin(t*.18));
    halo(sun,0,h*.89,'#a5fffbbb');
    halo(sun,0,h*.45,'#fffae4f0');
    // Perspective, soft-edged shafts and two counter-moving layers of ripples.
    c.globalCompositeOperation='screen';
    for(let i=0;i<26;i++){
      const x=w*(i*.046-.07+.016*sin(t*.39+i)),tilt=(x-sun)*.49-w*.17;
      const r=(.008+.038*(.5+.5*sin(i*7.9)))*w;
      c.save();c.translate(x,0);c.transform(1,0,tilt/h,1,0,0);
      const beam=c.createLinearGradient(-r,0,r,0);
      beam.addColorStop(0,'#8efaff00');beam.addColorStop(.48,i%4?'#a1fdff':'#ffd6fc');beam.addColorStop(1,'#8efaff00');
      c.globalAlpha=.04+.17*(.5+.5*sin(i*26+t*.52));
      c.fillStyle=beam;
      c.beginPath();c.moveTo(-r*.76,0);c.lineTo(r*.76,0);c.lineTo(r*.03,h*(.45+.32*cos(i)));c.closePath();c.fill();
      c.restore();
    }
    for(let i=0;i<2;i++){
      const span=h*(i?1.32:1.04), drift=(t*(i?8:-10)-scroll*.024)%span;
      c.globalAlpha=i?.31:.65;
      for(let x=drift-span;x<w;x+=span)c.drawImage(mask,x,-h*.042,span,h*(i?.19:.135));
    }
    for(let i=0;i<92;i++){
      const x=w*((i*.618+.009*sin(t+i))%1),y=h*(.04+.9*((i*.387+t*.006)%1));
      const a=.5+.5*cos(t*1.7+i*2.7);
      c.globalAlpha=a*(question?.23:.74);
      if(i%11===0)star(x,y,1+a*3);
      else {c.fillStyle='#bdfff3';c.beginPath();c.arc(x,y,.5+i%3*.56,0,2*PI);c.fill();}
    }
    c.restore();
  };
}

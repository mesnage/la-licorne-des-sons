import {Container,Sprite} from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
// Fixed stations along the route. Each depth has its own spacing, scale and
// camera speed. Wrap stations only after the entire prop is outside the view.
const foothills=[
  [0,270,121,0], [1,780,150,9], [2,1170,46,-7], [0,1670,80,2], [3,1995,60,8]
];
const verge=[
  [3,85,125,18], [2,450,75,9], [0,1015,232,42], [2,1240,82,20], [3,1770,97,5]
];
export function createScenery(stage,textures,near){
 const stations=near?verge:foothills,cycle=near?2160:2390,speed=near?1.24:.54;
 const group=new Container();stage.add(group);
 const shadow=stage.brush(96,24,c=>{
   c.scale(1,.25);const g=c.createRadialGradient(48,48,0,48,48,48);
   g.addColorStop(0,'#584053b8');g.addColorStop(.65,'#75565f60');g.addColorStop(1,'#75565f00');
   c.fillStyle=g;c.fillRect(0,0,96,96);
 });
 const pool=[];
 return function draw({w,h,unit,scroll,shore,tint,focus,time}){
   const center=scroll*speed+w*unit*.5;
   const first=Math.floor((center-w*unit*.5-400)/cycle),last=Math.floor((center+w*unit*.5+400)/cycle);
   let count=0;
   for(let repeat=first;repeat<=last;repeat++){
     for(const [kind,offset,height,lift] of stations){
       const x=(repeat*cycle+offset-scroll*speed)/unit;
       const size=height/unit;
       if(x < -size*2 || x>w+size*2)continue;
       let item=pool[count];
       if(!item){
         const shade=new Sprite(shadow),sprite=new Sprite(textures[kind]);
         shade.anchor.set(.5,.5);sprite.anchor.set(.5,1);group.addChild(shade,sprite);
         item={shade,sprite};pool.push(item);
       }
       const {sprite:s,shade}=item;
       s.texture=textures[kind];s.visible=true;s.height=size;s.width=size*s.texture.width/s.texture.height;
       s.position.set(x,near?h+lift/unit:h*(shore+.048)+lift/unit);
       s.tint=tint;s.alpha=(near?1:.94)*(1-focus);
       s.rotation=kind===2?.024*Math.sin(time*1.65+offset):0;
       shade.position.set(x+size*.09,s.y-size*.022);
       shade.visible=true;shade.width=s.width*.94;shade.height=size*.085;shade.alpha=.67*(1-focus);
       count++;
     }
   }
   for(let i=count;i<pool.length;i++){pool[i].shade.visible=false;pool[i].sprite.visible=false;}
 };
}

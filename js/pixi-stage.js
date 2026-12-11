import { Application, Assets, Geometry, Mesh, Shader, Sprite, Texture } from '../assets/vendor/pixi-8.14.3/pixi.min.mjs';

// Pixi treats an extensionless document URL such as /scene as a directory.
// Resolve from this module so textures also work under a GitHub Pages project path.
const gameRoot = new window.URL('../', import.meta.url);
export const worldAssetUrl = path => new window.URL(path, gameRoot).href;

const vertex = `
in vec2 aPosition;
out vec2 vScreen;
void main() {
    vScreen = aPosition;
    gl_Position = vec4(aPosition * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}`;

// A stage belongs to a single scene iframe and renders only on its scene clock.
export async function createPaintedStage(view, urls, fragment, extra={}, {maxDensity=1.5,maxEdge=1800,textureUniforms=[]}={}) {
  const app = new Application(), owned=[];
  const size=new Float32Array(2), camera=new Float32Array(4), weather=new Float32Array(4);
  let shader,geometry,destroyed=false,lastWidth=0,lastHeight=0;
  function destroy(){
    if(destroyed)return;
    destroyed=true;
    if(app.renderer)app.destroy({removeView:true},{children:true});
    shader?.destroy();
    geometry?.destroy();
    for(const texture of owned)texture.destroy(true);
  }
  const opaque=urls.length>0;
  try{
    await app.init({preference:'webgl',autoStart:false,antialias:false,autoDensity:true,backgroundAlpha:opaque?1:0,
      resolution:Math.min(maxDensity,window.devicePixelRatio||1,maxEdge/Math.max(view.clientWidth,view.clientHeight,1))});
    const [panorama,...textures]=await Promise.all(urls.map(url=>Assets.load(worldAssetUrl(url))));
    geometry=new Geometry({
      attributes:{aPosition:{buffer:new Float32Array([0,0,1,0,1,1,0,1]),format:'float32x2'}},
      indexBuffer:new Uint16Array([0,1,2,0,2,3])
    });
    shader=Shader.from({gl:{vertex,fragment},resources:{
      ...Object.fromEntries(textureUniforms.map((key,i)=>[key,textures[i].source])),
      ...(panorama?{uPainting:panorama.source}:{}),environment:{
      ...extra,uSize:{value:size,type:'vec2<f32>'},uCamera:{value:camera,type:'vec4<f32>'},uWeather:{value:weather,type:'vec4<f32>'}
    }}});
    app.stage.addChild(new Mesh({geometry,shader}));
    app.canvas.className='pixi-landscape';
    app.canvas.setAttribute('aria-hidden','true');
    if(opaque)view.insertBefore(app.canvas,view.querySelector('#worldA'));
    else{
      app.canvas.classList.add('pixi-atmosphere');
      view.append(app.canvas);
    }
    return {
      panorama,textures,camera,weather,destroy,
      add(node){app.stage.addChild(node);},
      get destroyed(){return destroyed;},
      brush(w,h,draw){
        const canvas=document.createElement('canvas');
        canvas.width=w;canvas.height=h;
        draw(canvas.getContext('2d'));
        const texture=Texture.from(canvas);
        owned.push(texture);
        return texture;
      },
      sprite(texture,x,y){
        const sprite=new Sprite(texture);
        sprite.anchor.set(x,y);app.stage.addChild(sprite);return sprite;
      },
      render(w,h){
        if(w!==lastWidth||h!==lastHeight){
          app.renderer.resize(w,h);size.set([w,h]);
          lastWidth=w;lastHeight=h;
        }
        app.render();
      }
    };
  }catch(error){destroy();throw error;}
}

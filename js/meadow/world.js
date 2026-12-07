import { PAINTED_WORLDS, paintedWorld } from './themes.js?v=monde-21';
import { createDoorSigns } from './door-signs.js?v=roue-2';
/* Adapter shared by every workshop and curriculum exercise.
 * The iframe isolates the scene's SVG IDs/styles; answers/audio/storage stay in the host.
 */
/* `initial`: the painted world to mount first (a host that knows it never builds the meadow just to replace it). */
export function createWorld(parent,{onReady=()=>{},onBiome=()=>{},onError=()=>{},initial=0}={}){
  let frame=null,sceneFrame=null,pendingResolve=null,scene=null,disposed=false;
  let sceneBiome=paintedWorld(initial),biome=paintedWorld(initial),total=20,count=0,paused=false,first=true,loading=null,loadVersion=0,moveVersion=0,travelling=0,queuedTheme=null;
  let lamp={total:0,lit:0}; // the stop's lantern post, re-applied when a new scene arrives
  /* Roue round 2 (owner, 5 Dec: « not smooth at all between worlds »). A world change never freezes, blanks or cuts:
   * the scene on screen keeps living (retire(): it keeps only what is on screen) while the next one builds hidden;
   * the new scene then fades in over it and the old one is destroyed once covered. `gate`: the portal's world is built
   * during the walk to the portal and shown when she arrives. `retiring` (the scene fading out) and `openGate` are
   * dropped as soon as they are done or superseded: no closure keeps a previous scene alive (memory pass 20). */
  let retiring=null,openGate=null;
  const FADE=450;
  const reduced=()=>!!parent.ownerDocument?.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  function finishRetiring(){if(!retiring)return;const r=retiring;retiring=null;clearTimeout(r.timer);r.scene?.destroy();r.frame?.remove();}
  const signs=createDoorSigns(parent.ownerDocument??document,()=>scene);
  function loadTheme(next,{portal=false,gate=null,at=null}={}){
    if(disposed)return Promise.resolve(false);
    if(frame&&biome.id===next.id)return loading??Promise.resolve(true);
    const version=++loadVersion;
    openGate?.(false);openGate=null;
    pendingResolve?.(false);pendingResolve=null;
    if(frame&&frame!==sceneFrame)frame.remove();
    const oldBiome=sceneBiome;biome=next;
    // the scene on screen stays alive (not paused) and keeps only what is on screen while the next one builds; at a
    // portal it is still walking: it lets go of its scenery when she arrives (below)
    if(!gate){scene?.retire?scene.retire():scene?.releaseScenery?.();}
    const candidate=document.createElement('iframe');
    candidate.className='painted-scene';candidate.title=next.name;
    candidate.tabIndex=-1;candidate.setAttribute('aria-hidden','true');
    candidate.style.visibility='hidden';
    // every scene fills its host in the same place: the next one builds (and fades in) exactly over the one on screen
    candidate.style.position='absolute';candidate.style.inset='0';
    if(parent.style&&parent.ownerDocument?.defaultView?.getComputedStyle?.(parent).position==='static')parent.style.position='relative';
    frame=candidate;
    const promise=new Promise(resolve=>{
      pendingResolve=resolve;
      const fail=()=>{
        if(disposed||version!==loadVersion){resolve(false);return;}
        candidate.remove();frame=sceneFrame;biome=oldBiome;loading=null;pendingResolve=null;
        scene?.retire?.(false);scene?.setPaused(paused);
        onError('Ce décor ne peut pas se charger. Tu peux réessayer ou continuer ici.');resolve(false);
      };
      /* Both listeners close over the candidate only (never the previous scene). Drop them as soon as one fires. */
      const release=()=>{candidate.removeEventListener?.('load',arrived);candidate.removeEventListener?.('error',failed);};
      const failed=()=>{release();fail();};
      const arrived=async()=>{
        release();
        if(disposed||version!==loadVersion){candidate.remove();resolve(false);return;}
        // the scene builds in slices (preview.js): it may finish after the frame's load event
        let loaded=null;try{loaded=candidate.contentWindow.meadowScene||await candidate.contentWindow.meadowSceneReady;}catch(e){loaded=null;}
        if(disposed||version!==loadVersion){candidate.remove();resolve(false);return;}
        if(!loaded){fail();return;}
        // her place on the road is painted while hidden, a tile at a time between frames (never one long task while
        // the world on screen is moving); a portal's world waits (built, hidden) until she reaches the portal
        const settle=()=>{const p=loaded.reset?.(total,at??count,true);return p?.then?p.catch(()=>{}):null;};
        let wait=!gate||at!=null?settle():null;if(wait)await wait;
        if(gate&&!await gate){if(version===loadVersion){candidate.remove();frame=sceneFrame;biome=oldBiome;loading=null;pendingResolve=null;scene?.retire?.(false);}else candidate.remove();resolve(false);return;}
        if(disposed||version!==loadVersion){candidate.remove();resolve(false);return;}
        if(gate&&at!==count&&(wait=settle()))await wait;
        if(disposed||version!==loadVersion){candidate.remove();resolve(false);return;}
        finishRetiring();
        const oldScene=scene,oldFrame=sceneFrame;
        const fade=!reduced()&&oldFrame&&typeof candidate.getBoundingClientRect==='function';
        if(fade)signs.glide?.(FADE+120);
        scene=loaded;scene.setLayoutListener?.(signs.follow);sceneBiome=next;sceneFrame=candidate;scene.reset(total,count);signs.adopt();scene.lanterns?.(lamp.total,lamp.lit,lamp.at);scene.setPaused(paused);
        oldScene?.setLayoutListener?.(null);
        // the new world fades in over the old one (which keeps moving underneath), then the old one goes
        candidate.style.opacity=fade?'0':'1';candidate.style.visibility='visible';
        if(fade){
          // two frames for the crossroads of the new world to settle, then the fade
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          candidate.style.transition=`opacity ${FADE}ms ease-out`;candidate.style.opacity='1';
          retiring={scene:oldScene,frame:oldFrame,timer:setTimeout(finishRetiring,FADE+60)};
        }else{oldScene?.destroy();oldFrame?.remove();}
        if(portal&&!fade)candidate.classList.add('portal-arrival');
        document.body.dataset.paintedHabitat=next.habitat;
        loading=null;pendingResolve=null;onBiome({...next,number:next.id+1});
        if(first){first=false;onReady();}
        resolve(true);
      };
      candidate.addEventListener('load',arrived,{once:true});
      candidate.addEventListener('error',failed,{once:true});
    });
    loading=promise;
    const params=new window.URL(parent.ownerDocument?.location?.search || '?',import.meta.url).searchParams;
    const page=new window.URL('../../scene.html?scene&v=roue-2',import.meta.url);
    page.searchParams.set('habitat',next.habitat);
    if(parent.id==='pilotWorld')page.searchParams.set('reading','');
    if(params.has('perf'))page.searchParams.set('perf','');
    if((next.habitat==='jungle'||next.habitat==='beach')&&!params.has('classic')&&window.navigator?.onLine!==false)page.searchParams.set('pixi','');
    candidate.src=page.href;
    parent.append(candidate);
    return promise;
  }
  void loadTheme(biome);
  return {
    reset(length,startWorld=0,at=0){
      ++moveVersion;travelling=0;queuedTheme=null;signs.clear();total=length;count=at;lamp={total:0,lit:0};scene?.reset(total,count);
      void loadTheme(paintedWorld(startWorld));
    },
    /** Answers become signs on the crossroads doors when they are few and short enough to read there. */
    placeChoices(buttons=[]){if(!buttons.length){signs.clear();return false;}return signs.offer(buttons);},
    get forked(){return signs.active;},
    async moveTo(at,options){
      signs.clear();const version=++moveVersion;travelling=version;
      if(loading&&!await loading){if(travelling===version)travelling=0;return false;}
      if(disposed||version!==moveVersion)return false;
      // the walk to a portal: the next world builds (hidden) while she walks, and shows when she arrives
      const crossing=!options?.returning&&at>count&&at%10===0&&at<total;
      let early=null;
      if(crossing){
        let open;const gate=new Promise(r=>{open=r;});
        early=loadTheme(paintedWorld((biome.id+1)%PAINTED_WORLDS.length),{portal:true,gate,at});
        openGate=ok=>{openGate=null;open(ok);};
      }
      const arrived=await (scene?.moveTo(at,options)??false);
      if(version===moveVersion){
        travelling=0;
        if(arrived){
          count=at;
          const next=queuedTheme;queuedTheme=null;
          if(next&&!(early&&next.id===biome.id)){openGate?.(false);await loadTheme(next,{portal:crossing});}
          else if(early){scene?.retire?.();openGate?.(true);await early;}
        }else openGate?.(false);
      }else if(early)openGate?.(false);
      return arrived&&version===moveVersion;
    },
    cancel(){++moveVersion;travelling=0;queuedTheme=null;scene?.cancel();},
    quiet(){/* Ambient life remains active while the child reads. */},
    setPaused(value){paused=!!value;scene?.setPaused(value);},
    /** A tap at host client coordinates: Paillette, Momo or an animal reacts (never an answer). Returns who, or null. */
    poke(clientX,clientY){const r=sceneFrame?.getBoundingClientRect();if(!scene?.poke||!r||paused)return null;return scene.poke(clientX-r.left,clientY-r.top);},
    /** The current stop's lantern post: `total` lanterns, `lit` already lit; light(n) lights up to n, one by one. */
    lanterns(total,lit=0,at){lamp={total,lit,at};scene?.lanterns?.(total,lit,at);},
    light(n){lamp.lit=n;scene?.light?.(n);},
    /** Plays a comic beat (gags.js); false when it cannot be shown (reduced motion, no scene yet). */
    gag(id){return !!(scene&&!paused&&scene.gag?.(id));},
    react(emotion){
      if(signs.picked>=0&&(emotion==='proud'||emotion==='encouraging'))scene?.chooseDoor?.(signs.picked,emotion==='proud');
      scene?.react(emotion);
    },
    setTheme(id){
      if(!PAINTED_WORLDS.some(world=>world.id===id))return false;
      if(travelling){queuedTheme=paintedWorld(id);return true;}
      void loadTheme(paintedWorld(id));return true;
    },
    state(){return {...(scene?.state()??{ready:false}),habitat:biome.habitat,theme:biome.id,pendingTheme:queuedTheme?.id??null};},
    destroy(){signs.dispose();disposed=true;openGate?.(false);finishRetiring();scene?.destroy();++loadVersion;++moveVersion;pendingResolve?.(false);parent.replaceChildren();scene=null;}
  };
}

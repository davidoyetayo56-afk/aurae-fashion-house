import { useEffect } from "react";

const haptic = () => { try { if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(10); } catch {} };

export function useHaptics() { return haptic; }

export default function InteractionLayer() {
  useEffect(() => {
    const fine = window.matchMedia("(hover:hover) and (pointer:fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0, lastY = window.scrollY, lastTime = performance.now(), velocity = 0;
    const magnetic = new Map();
    const targets = ".home-premium-cta,.pill.primary,.studio-add,.bag,.floating-tote";
    const move = (event) => {
      if (!fine.matches || reduced.matches || event.target.closest(".stage-canvas, .stage-canvas *, .stage, .stage *")) return;
      const el = event.target.closest(targets);
      if (!el) return;
      const rect = el.getBoundingClientRect(), dx = event.clientX - (rect.left + rect.width / 2), dy = event.clientY - (rect.top + rect.height / 2);
      if (Math.hypot(dx,dy) > 120) return;
      const x = dx * .3, y = dy * .3;
      el.style.setProperty("--mag-x", x + "px"); el.style.setProperty("--mag-y", y + "px"); magnetic.set(el, true);
    };
    const leave = (event) => { const el = event.target.closest?.(targets); if (el) { el.style.setProperty("--mag-x","0px"); el.style.setProperty("--mag-y","0px"); magnetic.delete(el); } };
    const pointerTilt = (event) => {
      if (!fine.matches || reduced.matches || event.target.closest(".stage-canvas, .stage-canvas *")) return;
      const el = event.target.closest(".collection-card,.home-premium-tile,.lookbook-grid figure");
      if (!el) return;
      const r = el.getBoundingClientRect(), speed = Math.min(1, Math.hypot(event.movementX || 0,event.movementY || 0)/32);
      el.style.setProperty("--tilt-x", (((event.clientY-r.top)/r.height)-.5)*-8*speed + "deg");
      el.style.setProperty("--tilt-y", (((event.clientX-r.left)/r.width)-.5)*8*speed + "deg");
    };
    const tiltOut = (event) => { const el=event.target.closest?.(".collection-card,.home-premium-tile,.lookbook-grid figure"); if(el){el.style.setProperty("--tilt-x","0deg");el.style.setProperty("--tilt-y","0deg");} };
    const scroll = () => {
      if (document.hidden) return;
      const now=performance.now(), y=window.scrollY; velocity=(y-lastY)/Math.max(1,now-lastTime); lastY=y; lastTime=now;
      document.documentElement.style.setProperty("--scroll-depth",Math.min(1,Math.max(0,(y-8)/180)));
      document.documentElement.style.setProperty("--scroll-velocity",Math.max(-2,Math.min(2,velocity)).toFixed(3)); document.documentElement.style.setProperty("--touch-skew",(Math.max(-2,Math.min(2,velocity*1.4)))+"deg");
      cancelAnimationFrame(raf); raf=requestAnimationFrame(()=>{document.documentElement.dataset.scrolled=y>8?"true":"false";});
    };
    const hapticClick=(event)=>{const el=event.target.closest("button,[role=button]");if(!el)return; if(event.target.closest(".wear-indicator")||el.matches(".auto-rotate-switch,.pill.primary,.studio-add")){try{if(navigator.vibrate)navigator.vibrate(10)}catch{}} if(el.matches("button.pill.primary,.studio-add")){el.classList.remove("motion-progress");void el.offsetWidth;el.classList.add("motion-progress");window.setTimeout(()=>el.classList.remove("motion-progress"),820);}};
    const initGlides=()=>{document.querySelectorAll(".studio-categories,.studio-size-row>div,.sizes,.preset-buttons,.navlinks").forEach(group=>{group.classList.add("motion-glide-group");if(!group.querySelector(".motion-glide-pill")){const pill=document.createElement("span");pill.className="motion-glide-pill";pill.setAttribute("aria-hidden","true");group.appendChild(pill);}const place=el=>{if(!el)return;const a=group.getBoundingClientRect(),b=el.getBoundingClientRect();group.style.setProperty("--glide-x",(b.left-a.left+group.scrollLeft)+"px");group.style.setProperty("--glide-scale",String(b.width/Math.max(1,a.width)));};const active=[...group.querySelectorAll("button,a")].find(el=>el.classList.contains("active")||el.classList.contains("selected"));place(active);if(!group.dataset.glideBound){group.dataset.glideBound="true";group.addEventListener("click",e=>{const item=e.target.closest("button,a");if(item&&group.contains(item))requestAnimationFrame(()=>place(item));});}});};
    const loaded = (event) => {
      const img=event.target;
      if (!(img instanceof HTMLImageElement)) return;
      if (event.type==="load") img.classList.add("motion-image-loaded");
      else img.classList.add("motion-image-failed");
    };
    initGlides();
    const glideObserver=new MutationObserver(()=>initGlides());
    glideObserver.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
    document.addEventListener("click",hapticClick,true);
    document.addEventListener("pointermove",move,{passive:true});
    document.addEventListener("pointerout",leave,{passive:true});
    document.addEventListener("pointermove",pointerTilt,{passive:true});
    document.addEventListener("pointerout",tiltOut,{passive:true});
    document.addEventListener("load",loaded,true); document.addEventListener("error",loaded,true);
    window.addEventListener("scroll",scroll,{passive:true}); scroll();
    return () => { cancelAnimationFrame(raf); glideObserver.disconnect(); document.removeEventListener("click",hapticClick,true); document.removeEventListener("pointermove",move); document.removeEventListener("pointerout",leave); document.removeEventListener("pointermove",pointerTilt); document.removeEventListener("pointerout",tiltOut); document.removeEventListener("load",loaded,true); document.removeEventListener("error",loaded,true); window.removeEventListener("scroll",scroll); };
  }, []);
  return null;
}

export function GlideGroup({ children, className="", activeIndex=0 }) {
  return <div className={"motion-glide-group "+className} data-active-index={activeIndex}>{children}<span className="motion-glide-pill" aria-hidden="true"/></div>;
}

export function HoldConfirmButton({ children, onConfirm, className="", disabled=false }) {
  let timer, started=false;
  const start=()=>{if(disabled)return;started=true;timer=window.setTimeout(()=>{started=false;try{if(navigator.vibrate)navigator.vibrate(10)}catch{}onConfirm?.();},1200);};
  const cancel=()=>{if(timer)window.clearTimeout(timer);started=false;};
  return <button type="button" className={"hold-confirm "+className} disabled={disabled} onPointerDown={start} onPointerUp={cancel} onPointerLeave={cancel} onPointerCancel={cancel} onKeyDown={(e)=>{if(e.key===" "||e.key==="Enter")start();}} onKeyUp={cancel} onContextMenu={e=>e.preventDefault()}>{children}</button>;
}

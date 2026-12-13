"use client";

import { memo, useEffect, useRef } from "react";

// One passive listener for all visible faces, even in a long conversation.
// Coordinates stay in memory and never enter React state, storage or analytics.
const faces = new Set<SVGGElement>();
let disconnect: (() => void) | undefined;

function track() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let point: { x: number; y: number } | undefined;
  let frame = 0;
  function paint() {
    frame = 0;
    const target = point;
    const updates = Array.from(faces, eyes => {
      const area = eyes.parentElement!.firstElementChild!.getBoundingClientRect();
      let x = 0, y = 0;
      if (target && area.width && area.bottom > 0 && area.top < innerHeight) {
        const dx = target.x - area.left - area.width / 2;
        const dy = target.y - area.top - area.height / 2;
        const distance = Math.max(72, Math.hypot(dx, dy));
        x = 10 * dx / distance;
        y = 7 * dy / distance;
      }
      return { eyes, transform: "translate(" + x.toFixed(2) + "px," + y.toFixed(2) + "px)" };
    });
    updates.forEach(({eyes, transform}) => { eyes.style.transform = transform; });
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
  function reset() { point = undefined; schedule(); }
  function move(e: PointerEvent) {
    if (reduced.matches || e.pointerType !== "mouse") {
      if (point) reset();
      return;
    }
    point = { x: e.clientX, y: e.clientY };
    schedule();
  }
  function scroll() { if (point) schedule(); }
  const controller = new AbortController();
  const options = { signal: controller.signal, passive: true };
  window.addEventListener("pointermove", move, options);
  document.documentElement.addEventListener("pointerleave", reset, options);
  window.addEventListener("blur", reset, options);
  window.addEventListener("resize", scroll, options);
  document.addEventListener("scroll", scroll, { ...options, capture: true });
  document.addEventListener("visibilitychange", reset, options);
  reduced.addEventListener("change", reset, options);
  return () => { controller.abort(); cancelAnimationFrame(frame); };
}

export const MilaFace = memo(function MilaFace({ full = false, talking = false, happy = false, className }: {
  full?: boolean; talking?: boolean; happy?: boolean; className?: string;
}) {
  const eyes = useRef<SVGGElement>(null);
  useEffect(() => {
    const group = eyes.current;
    if (!group || happy) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        faces.add(group);
        disconnect ??= track();
      } else {
        faces.delete(group);
        group.style.transform = "";
        if (!faces.size) { disconnect?.(); disconnect = undefined; }
      }
    });
    observer.observe(group.ownerSVGElement!);
    return () => {
      observer.disconnect();
      faces.delete(group);
      if (!faces.size) { disconnect?.(); disconnect = undefined; }
    };
  }, [happy]);
  const view = full ? [-94, -184, happy ? 320 : 430.4, 476] : [-4, -46, 230, 230];
  const src = "/brand/mila/mila-" + (full ? "" : "head-") + (happy ? "happy" : full || talking ? "talk" : "neutral") + ".svg";
  return <svg aria-hidden="true" focusable="false" className={className} width="100%" height="100%"
    viewBox={view.join(" ")} preserveAspectRatio={full ? "xMidYMax meet" : "xMidYMid meet"}>
    <image href={src} x={view[0]} y={view[1]} width={view[2]} height={view[3]}/>
    {!happy && <g>
      <rect x="35" y="83" width="98" height="38" fill="#E8772E"/>
      <g ref={eyes} data-mila-eyes="">
        {[36,108].map(x => <g key={x}>
          <rect x={x} y="84" width="24" height="36" fill="#1E1B2E"/>
          <rect x={x} y="84" width="12" height="12" fill="white"/>
        </g>)}
      </g>
    </g>}
  </svg>;
});

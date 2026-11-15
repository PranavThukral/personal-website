"use client";

import { useEffect, useRef } from "react";

// A small, decorative canvas. Pointer movement stays outside React's render loop.
export function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const pointer = { x: -1000, y: -1000 };
    const characters = "01{}[]<>/;:+=";
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastDraw = 0;
    let elapsed = 0;

    const draw = () => {
      context.clearRect(0, 0, width, height);
      context.font = "11px ui-monospace, monospace";
      context.textAlign = "center";
      for (let column = 0; column < Math.ceil(width / 56); column++) {
        for (let row = 0; row < Math.ceil(height / 48); row++) {
          const seed = ((column * 73856093) ^ (row * 19349663)) >>> 0;
          if (seed % 4 !== 0) continue;
          const x = column * 56 + 24 + (seed % 13);
          const y =
            (row * 48 + (seed % 29) + elapsed * (3 + (seed % 5))) %
            (height + 24);
          const distance = Math.hypot(x - pointer.x, y - pointer.y);
          const response =
            finePointer.matches && !reducedMotion.matches
              ? Math.max(0, 1 - distance / 170)
              : 0;
          context.fillStyle = `rgba(60, 70, 80, ${0.035 + response * 0.16})`;
          context.fillText(characters[seed % characters.length], x, y);
        }
      }
    };

    const tick = (time: number) => {
      if (time - lastDraw >= 50) {
        elapsed += Math.min(time - lastDraw, 100) / 1000;
        lastDraw = time;
        draw();
      }
      frame = requestAnimationFrame(tick);
    };
    const configure = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastDraw = performance.now();
      draw();
      if (!reducedMotion.matches && finePointer.matches && !document.hidden)
        frame = requestAnimationFrame(tick);
    };
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };
    const move = (event: PointerEvent) => {
      if (finePointer.matches && event.pointerType !== "touch") {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
      }
    };
    const leave = (event: PointerEvent) => {
      if (!event.relatedTarget) {
        pointer.x = -1000;
        pointer.y = -1000;
      }
    };

    resize();
    configure();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerout", leave, { passive: true });
    document.addEventListener("visibilitychange", configure);
    reducedMotion.addEventListener("change", configure);
    finePointer.addEventListener("change", configure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", leave);
      document.removeEventListener("visibilitychange", configure);
      reducedMotion.removeEventListener("change", configure);
      finePointer.removeEventListener("change", configure);
    };
  }, []);

  return (
    <div className="ambient-background" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}

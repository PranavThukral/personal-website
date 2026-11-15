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
      const responsive = finePointer.matches && !reducedMotion.matches;
      if (responsive && pointer.x > -500) {
        const glow = context.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          240,
        );
        glow.addColorStop(0, "rgba(170, 192, 208, 0.20)");
        glow.addColorStop(0.4, "rgba(195, 211, 222, 0.11)");
        glow.addColorStop(1, "rgba(220, 230, 238, 0)");
        context.fillStyle = glow;
        context.fillRect(pointer.x - 240, pointer.y - 240, 480, 480);
      }
      context.font = "12px ui-monospace, monospace";
      context.textAlign = "center";
      for (let column = 0; column < Math.ceil(width / 56); column++) {
        for (let row = 0; row < Math.ceil(height / 48); row++) {
          const seed = ((column * 73856093) ^ (row * 19349663)) >>> 0;
          const x = column * 56 + 24 + (seed % 13);
          const y =
            (row * 48 + (seed % 29) + elapsed * (3 + (seed % 5))) %
            (height + 24);
          const distance = Math.hypot(x - pointer.x, y - pointer.y);
          const response = responsive ? Math.max(0, 1 - distance / 220) : 0;
          // Keep the page quiet at rest; the full character field appears near the pointer.
          const alpha = (seed % 4 === 0 ? 0.045 : 0) + response * 0.3;
          if (alpha < 0.005) continue;
          context.fillStyle = `rgba(60, 70, 80, ${alpha})`;
          context.fillText(characters[seed % characters.length], x, y);
        }
      }
    };

    const tick = (time: number) => {
      if (time - lastDraw >= 1000 / 30) {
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

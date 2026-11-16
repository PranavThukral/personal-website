"use client";

import { useEffect, useRef } from "react";
import styles from "./ambient-background.module.css";

const SPOTLIGHT_SIZE = 440;
const characters = "01{}[]/;:+=";

function glyphs(
  columns: number,
  rows: number,
  opacity: number,
  sparse = false,
) {
  let markup = "";
  for (let column = 0; column < columns; column++) {
    for (let row = 0; row < rows; row++) {
      const seed = ((column * 73856093) ^ (row * 19349663)) >>> 0;
      if (sparse && seed % 4 !== 0) continue;
      markup += `<text x="${column * 56 + 24 + (seed % 13)}" y="${row * 48 + 14 + (seed % 23)}" opacity="${opacity}">${characters[seed % characters.length]}</text>`;
    }
  }
  return markup;
}

function imageUrl(markup: string) {
  return `url("data:image/svg+xml,${encodeURIComponent(markup)}")`;
}

// Both textures are constant, small images. Moving the spotlight does not redraw
// characters, gradients, or a viewport-sized canvas.
const fieldStyle = {
  backgroundImage: imageUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="336" height="288"><g fill="#3c4650" font-family="monospace" font-size="12" text-anchor="middle">${glyphs(6, 6, 0.045, true)}</g></svg>`,
  ),
};

const spotlightStyle = {
  backgroundImage: imageUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="440"><defs><radialGradient id="glow"><stop stop-color="#aac0d0" stop-opacity=".20"/><stop offset=".4" stop-color="#c3d3de" stop-opacity=".11"/><stop offset="1" stop-color="#dce6ee" stop-opacity="0"/></radialGradient><radialGradient id="fade"><stop stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient><mask id="reveal"><circle cx="220" cy="220" r="220" fill="url(#fade)"/></mask></defs><circle cx="220" cy="220" r="220" fill="url(#glow)"/><g mask="url(#reveal)" fill="#3c4650" font-family="monospace" font-size="12" text-anchor="middle">${glyphs(8, 9, 0.3)}</g></svg>`,
  ),
};

export function AmbientBackground() {
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const spotlight = spotlightRef.current;
    if (!spotlight) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let frame = 0;
    let x = 0;
    let y = 0;
    let renderedX = Number.NaN;
    let renderedY = Number.NaN;
    let visible = false;
    let focused = document.hasFocus();

    const enabled = () =>
      finePointer.matches &&
      !reducedMotion.matches &&
      !document.hidden &&
      focused;

    const hide = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (visible) spotlight.style.opacity = "0";
      visible = false;
    };
    const paint = () => {
      frame = 0;
      if (!enabled()) return hide();
      spotlight.style.transform = `translate3d(${x - SPOTLIGHT_SIZE / 2}px, ${y - SPOTLIGHT_SIZE / 2}px, 0)`;
      if (!visible) spotlight.style.opacity = "1";
      renderedX = x;
      renderedY = y;
      visible = true;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !enabled()) return;
      x = Math.round(event.clientX);
      y = Math.round(event.clientY);
      if (visible && x === renderedX && y === renderedY) return;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const leave = (event: PointerEvent) => {
      if (!event.relatedTarget) hide();
    };
    const blur = () => {
      focused = false;
      hide();
    };
    const focus = () => {
      focused = true;
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerout", leave, { passive: true });
    window.addEventListener("pointercancel", hide, { passive: true });
    window.addEventListener("blur", blur);
    window.addEventListener("focus", focus);
    document.addEventListener("visibilitychange", hide);
    reducedMotion.addEventListener("change", hide);
    finePointer.addEventListener("change", hide);
    return () => {
      hide();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", leave);
      window.removeEventListener("pointercancel", hide);
      window.removeEventListener("blur", blur);
      window.removeEventListener("focus", focus);
      document.removeEventListener("visibilitychange", hide);
      reducedMotion.removeEventListener("change", hide);
      finePointer.removeEventListener("change", hide);
    };
  }, []);

  return (
    <div className="ambient-background" aria-hidden="true">
      <div className={styles.field} style={fieldStyle} />
      <div
        ref={spotlightRef}
        className={styles.spotlight}
        style={spotlightStyle}
      />
    </div>
  );
}

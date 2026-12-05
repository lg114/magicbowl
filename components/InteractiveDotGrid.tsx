"use client";

import { useEffect, useRef } from "react";

interface Dot { ox: number; oy: number; x: number; y: number; vx: number; vy: number; }
interface Ripple { x: number; y: number; radius: number; strength: number; }

const SPACING = 24;
const RADIUS = 148;
const RADIUS_SQ = RADIUS * RADIUS;
const PULL = 0.24;
const SPRING = 0.085;
const DAMPING = 0.78;
const BUCKETS = 8;
const PI2 = Math.PI * 2;

const STATIC_STYLES = Array.from({ length: BUCKETS }, (_, i) => `rgba(191,179,155,${(0.025 + ((i + 0.5) / BUCKETS) * 0.095).toFixed(3)})`);
const ACTIVE_STYLES = Array.from({ length: BUCKETS }, (_, i) => {
  const t = (i + 1) / BUCKETS;
  return `rgba(${Math.round(182 + t * 34)},${Math.round(171 + t * 35)},${Math.round(150 + t * 36)},${Math.min(0.38, 0.12 + t * 0.26).toFixed(3)})`;
});

// 首页引力点阵：离屏烘焙静态底图 + 稀疏邻域活跃点合批绘制，静止 0% CPU
export default function InteractiveDotGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const bgCanvas = document.createElement("canvas");
    const bgCtx = bgCanvas.getContext("2d");
    if (!canvas || !ctx || !bgCtx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    let width = 0, height = 0, dpr = 1, cols = 0, rows = 0, offsetX = 0, offsetY = 0;
    let dots: Dot[] = [];
    let activeFlag = new Uint8Array(0);
    let activeList: number[] = [];
    const ripples: Ripple[] = [];
    const bucketDots: number[][] = Array.from({ length: BUCKETS }, () => []);
    const pointer = { x: -9999, y: -9999, active: false };
    let rafId: number | null = null;

    const activateArea = (cx: number, cy: number, r: number) => {
      const c0 = Math.max(0, Math.floor((cx - r - offsetX) / SPACING));
      const c1 = Math.min(cols - 1, Math.ceil((cx + r - offsetX) / SPACING));
      const r0 = Math.max(0, Math.floor((cy - r - offsetY) / SPACING));
      const r1 = Math.min(rows - 1, Math.ceil((cy + r - offsetY) / SPACING));
      for (let row = r0; row <= r1; row++) {
        for (let col = c0, idx = row * cols + c0; col <= c1; col++, idx++) {
          if (!activeFlag[idx]) { activeFlag[idx] = 1; activeList.push(idx); }
        }
      }
    };

    const buildGrid = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = bgCanvas.width = Math.floor(width * dpr);
      canvas.height = bgCanvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      cols = Math.ceil(width / SPACING) + 1;
      rows = Math.ceil(height / SPACING) + 1;
      offsetX = (width - (cols - 1) * SPACING) / 2;
      offsetY = (height - (rows - 1) * SPACING) / 2;
      dots = new Array(cols * rows);
      activeFlag = new Uint8Array(dots.length);
      activeList = [];

      const cx = width * 0.5, cy = height * 0.44;
      const rx = Math.max(width * 0.48, 280), ry = Math.max(height * 0.46, 260);
      const staticBuckets: number[][] = Array.from({ length: BUCKETS }, () => []);

      for (let r = 0; r < rows; r++) {
        const y = offsetY + r * SPACING;
        const ny2 = ((y - cy) / ry) ** 2;
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const x = offsetX + c * SPACING;
          const vignette = Math.max(0, 1 - (((x - cx) / rx) ** 2 + ny2) * 0.72);
          dots[i] = { ox: x, oy: y, x, y, vx: 0, vy: 0 };
          staticBuckets[Math.min(BUCKETS - 1, Math.floor(vignette * BUCKETS))].push(i);
        }
      }

      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bgCtx.clearRect(0, 0, width, height);
      for (let b = 0; b < BUCKETS; b++) {
        const list = staticBuckets[b];
        if (!list.length) continue;
        bgCtx.fillStyle = STATIC_STYLES[b];
        bgCtx.beginPath();
        for (const idx of list) {
          const d = dots[idx];
          bgCtx.moveTo(d.ox + 1.05, d.oy);
          bgCtx.arc(d.ox, d.oy, 1.05, 0, PI2);
        }
        bgCtx.fill();
      }
    };

    const drawStatic = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bgCanvas, 0, 0);
    };

    const tick = () => {
      rafId = null;
      if (document.hidden || reducedMotion) return;

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += 8;
        rp.strength *= 0.945;
        if (rp.strength < 0.04 || rp.radius > 540) ripples.splice(i, 1);
        else activateArea(rp.x, rp.y, rp.radius + 46);
      }
      if (pointer.active) activateArea(pointer.x, pointer.y, RADIUS);

      drawStatic();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let b = 0; b < BUCKETS; b++) bucketDots[b].length = 0;

      for (let k = activeList.length - 1; k >= 0; k--) {
        const i = activeList[k];
        const d = dots[i];
        let tx = d.ox, ty = d.oy, glow = 0;

        if (pointer.active) {
          const dx = pointer.x - d.ox, dy = pointer.y - d.oy, d2 = dx * dx + dy * dy;
          if (d2 < RADIUS_SQ && d2 > 0.001) {
            const eased = (1 - Math.sqrt(d2) / RADIUS) ** 2;
            tx += dx * eased * PULL;
            ty += dy * eased * PULL;
            glow = eased;
          }
        }
        for (const rp of ripples) {
          const rdx = d.ox - rp.x, rdy = d.oy - rp.y, rDist = Math.hypot(rdx, rdy), band = Math.abs(rDist - rp.radius);
          if (band < 46 && rDist > 0.001) {
            const wave = (1 - band / 46) * rp.strength;
            tx += (rdx / rDist) * wave * 12;
            ty += (rdy / rDist) * wave * 12;
            if (wave * 0.75 > glow) glow = wave * 0.75;
          }
        }

        d.vx = (d.vx + (tx - d.x) * SPRING) * DAMPING;
        d.vy = (d.vy + (ty - d.y) * SPRING) * DAMPING;
        d.x += d.vx;
        d.y += d.vy;

        const settled = Math.abs(tx - d.x) <= 0.04 && Math.abs(ty - d.y) <= 0.04 && Math.abs(d.vx) <= 0.04 && Math.abs(d.vy) <= 0.04;
        if (settled && tx === d.ox && ty === d.oy && glow <= 0.005) {
          d.x = d.ox; d.y = d.oy; d.vx = d.vy = 0;
          activeFlag[i] = 0;
          activeList[k] = activeList[activeList.length - 1];
          activeList.pop();
          continue;
        }
        if (settled) { d.x = tx; d.y = ty; d.vx = d.vy = 0; }

        ctx.clearRect(d.ox - 2.5, d.oy - 2.5, 5, 5);
        bucketDots[Math.min(BUCKETS - 1, Math.floor(glow * BUCKETS))].push(d.x, d.y, 1 + glow * 0.6);
      }

      for (let b = 0; b < BUCKETS; b++) {
        const arr = bucketDots[b];
        if (!arr.length) continue;
        ctx.fillStyle = ACTIVE_STYLES[b];
        ctx.beginPath();
        for (let k = 0; k < arr.length; k += 3) {
          ctx.moveTo(arr[k] + arr[k + 2], arr[k + 1]);
          ctx.arc(arr[k], arr[k + 1], arr[k + 2], 0, PI2);
        }
        ctx.fill();
      }
      if (activeList.length > 0 || ripples.length > 0) rafId = window.requestAnimationFrame(tick);
    };

    const wake = () => { if (!reducedMotion && !document.hidden && rafId === null) rafId = window.requestAnimationFrame(tick); };
    const onPointerMove = (e: PointerEvent) => { if (e.pointerType !== "touch") { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; wake(); } };
    const onPointerLeave = () => { if (pointer.active) { pointer.active = false; wake(); } };
    const spawnRipple = (x: number, y: number, strength: number) => {
      if (reducedMotion) return;
      ripples.push({ x, y, radius: 6, strength });
      if (ripples.length > 3) ripples.shift();
      wake();
    };
    const onPointerDown = (e: PointerEvent) => { if (!(e.target as HTMLElement | null)?.closest("a, button")) spawnRipple(e.clientX, e.clientY, 1); };
    const onCustomRipple = (e: Event) => {
      const d = (e as CustomEvent<{ x?: number; y?: number }>).detail;
      spawnRipple(typeof d?.x === "number" ? d.x : 48, typeof d?.y === "number" ? d.y : 48, 1.15);
    };
    const onResize = () => { buildGrid(); drawStatic(); if (pointer.active || ripples.length) wake(); };
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) { if (rafId !== null) { window.cancelAnimationFrame(rafId); rafId = null; } ripples.length = 0; activeList.length = 0; activeFlag.fill(0); drawStatic(); }
    };
    const onVisibility = () => {
      if (document.hidden && rafId !== null) { window.cancelAnimationFrame(rafId); rafId = null; }
      else if (!document.hidden && (activeList.length || ripples.length || pointer.active)) wake();
    };

    buildGrid();
    drawStatic();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("magicbowl:ripple", onCustomRipple);
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("magicbowl:ripple", onCustomRipple);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  return <canvas ref={canvasRef} className="dot-field" aria-hidden="true" />;
}

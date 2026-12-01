"use client";

import { useEffect, useRef } from "react";

interface Dot {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseAlpha: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  strength: number;
}

// 首页交互式引力点阵：
// - 静止时完全休眠（零后台 CPU 占用），仅呈淡淡的暖炭点阵肌理
// - 鼠标滑过时周围点阵受柔和引力微聚并泛起暖砂微光，带弹簧阻尼回弹
// - 点击页面空白处触发一圈柔和涟漪波，尊重 prefers-reduced-motion
export default function InteractiveDotGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = reducedMotionQuery.matches;

    const SPACING = 24;
    const INTERACT_RADIUS = 148;
    const INTERACT_RADIUS_SQ = INTERACT_RADIUS * INTERACT_RADIUS;
    const PULL_STRENGTH = 0.24;
    const SPRING = 0.085;
    const DAMPING = 0.78;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let dots: Dot[] = [];
    let ripples: Ripple[] = [];

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
    };

    let rafId: number | null = null;

    const buildGrid = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const cols = Math.ceil(width / SPACING) + 1;
      const rows = Math.ceil(height / SPACING) + 1;
      const offsetX = (width - (cols - 1) * SPACING) / 2;
      const offsetY = (height - (rows - 1) * SPACING) / 2;
      const cx = width * 0.5;
      const cy = height * 0.44;
      const rx = Math.max(width * 0.48, 280);
      const ry = Math.max(height * 0.46, 260);

      const next: Dot[] = [];
      for (let r = 0; r < rows; r++) {
        const oy = offsetY + r * SPACING;
        for (let c = 0; c < cols; c++) {
          const ox = offsetX + c * SPACING;
          const nx = (ox - cx) / rx;
          const ny = (oy - cy) / ry;
          const ellip = nx * nx + ny * ny;
          // 边缘柔和消融进暖炭底色，中心略清晰但不抢正文
          const vignette = Math.max(0, 1 - ellip * 0.72);
          const baseAlpha = 0.025 + vignette * 0.095;
          next.push({ ox, oy, x: ox, y: oy, vx: 0, vy: 0, baseAlpha });
        }
      }
      dots = next;
    };

    const drawStatic = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        ctx.fillStyle = `rgba(191, 179, 155, ${d.baseAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(d.ox, d.oy, 1.05, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      rafId = null;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 更新点击涟漪
      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].radius += 8;
        ripples[i].strength *= 0.945;
        if (ripples[i].strength < 0.04 || ripples[i].radius > 540) {
          ripples.splice(i, 1);
        }
      }

      let moving = ripples.length > 0;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let targetX = d.ox;
        let targetY = d.oy;
        let glow = 0;

        if (pointer.active && !reducedMotion) {
          const dx = pointer.x - d.ox;
          const dy = pointer.y - d.oy;
          const distSq = dx * dx + dy * dy;
          if (distSq < INTERACT_RADIUS_SQ && distSq > 0.001) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / INTERACT_RADIUS;
            const eased = falloff * falloff;
            // 柔和引力：靠近指针的点轻向指针聚拢并微亮
            targetX = d.ox + dx * eased * PULL_STRENGTH;
            targetY = d.oy + dy * eased * PULL_STRENGTH;
            glow = eased;
          }
        }

        // 叠加点击涟漪的径向推力
        for (let r = 0; r < ripples.length; r++) {
          const rp = ripples[r];
          const rdx = d.ox - rp.x;
          const rdy = d.oy - rp.y;
          const rDist = Math.hypot(rdx, rdy);
          const band = Math.abs(rDist - rp.radius);
          if (band < 46 && rDist > 0.001) {
            const wave = (1 - band / 46) * rp.strength;
            targetX += (rdx / rDist) * wave * 12;
            targetY += (rdy / rDist) * wave * 12;
            glow = Math.max(glow, wave * 0.75);
          }
        }

        d.vx = (d.vx + (targetX - d.x) * SPRING) * DAMPING;
        d.vy = (d.vy + (targetY - d.y) * SPRING) * DAMPING;
        d.x += d.vx;
        d.y += d.vy;

        if (
          Math.abs(targetX - d.x) > 0.04 ||
          Math.abs(targetY - d.y) > 0.04 ||
          Math.abs(d.vx) > 0.04 ||
          Math.abs(d.vy) > 0.04
        ) {
          moving = true;
        } else {
          d.x = targetX;
          d.y = targetY;
          d.vx = 0;
          d.vy = 0;
        }

        const radius = 1 + glow * 0.6;
        const alpha = Math.min(0.38, d.baseAlpha + glow * 0.26);
        // 静止为低对比暖砂灰，靠近指针克制微亮，不压正文可读性
        const rCol = Math.round(182 + glow * (216 - 182));
        const gCol = Math.round(171 + glow * (206 - 171));
        const bCol = Math.round(150 + glow * (186 - 150));

        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (moving) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (reducedMotion) return;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
      wake();
    };

    const onPointerLeave = () => {
      pointer.active = false;
      wake();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (reducedMotion) return;
      const target = event.target as HTMLElement | null;
      // 点在链接或按钮上时不干扰常规交互，点在空白处泛起涟漪
      if (target?.closest("a, button")) return;
      ripples.push({ x: event.clientX, y: event.clientY, radius: 6, strength: 1 });
      if (ripples.length > 3) ripples.shift();
      wake();
    };

    const onCustomRipple = (event: Event) => {
      if (reducedMotion) return;
      const detail = (event as CustomEvent<{ x?: number; y?: number }>).detail;
      const x = typeof detail?.x === "number" ? detail.x : 48;
      const y = typeof detail?.y === "number" ? detail.y : 48;
      ripples.push({ x, y, radius: 10, strength: 1.15 });
      if (ripples.length > 3) ripples.shift();
      wake();
    };

    const onResize = () => {
      buildGrid();
      drawStatic();
      if (pointer.active || ripples.length > 0) wake();
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      if (reducedMotion) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        ripples = [];
        drawStatic();
      }
    };

    buildGrid();
    drawStatic();

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("magicbowl:ripple", onCustomRipple);
    window.addEventListener("resize", onResize, { passive: true });
    reducedMotionQuery.addEventListener("change", onMotionChange);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("magicbowl:ripple", onCustomRipple);
      window.removeEventListener("resize", onResize);
      reducedMotionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  return <canvas ref={canvasRef} className="dot-field" aria-hidden="true" />;
}

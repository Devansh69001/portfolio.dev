import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

interface Tracer {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  speed: number;
  gold: boolean;
}

/**
 * Computes a divergence-free 2D curl velocity field from a smooth multi-harmonic
 * potential function psi(x, y, t) without external dependencies.
 */
function curlField(x: number, y: number, t: number, px: number, py: number) {
  const s = 0.0028;
  const nx = x * s;
  const ny = y * s;
  const eps = 0.02;

  const psi = (ax: number, ay: number) =>
    Math.sin(ax * 2.1 + t * 0.35) * Math.cos(ay * 1.9 - t * 0.25) +
    0.55 * Math.cos(ax * 3.7 - ay * 2.4 + t * 0.42) +
    0.25 * Math.sin((ax + ay) * 4.5 - t * 0.3);

  // Finite difference partial derivatives -> v = (dPsi/dy, -dPsi/dx)
  const dPsiDy = (psi(nx, ny + eps) - psi(nx, ny - eps)) / (2 * eps);
  const dPsiDx = (psi(nx + eps, ny) - psi(nx - eps, ny)) / (2 * eps);

  let vx = dPsiDy;
  let vy = -dPsiDx;

  // Subtle local tangential pointer curl impulse
  const dx = x - px;
  const dy = y - py;
  const distSq = dx * dx + dy * dy;
  if (px > 0 && distSq > 1 && distSq < 48000) {
    const falloff = (1 - distSq / 48000) * 0.9;
    const dist = Math.sqrt(distSq);
    vx += (-dy / dist) * falloff;
    vy += (dx / dist) * falloff;
  }

  return { vx, vy };
}

export function CurlNoiseCanvas({
  className = "",
  opacity = 0.65,
}: {
  className?: string;
  opacity?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = canvas.offsetWidth * Math.min(window.devicePixelRatio || 1, 1.5));
    let height = (canvas.height = canvas.offsetHeight * Math.min(window.devicePixelRatio || 1, 1.5));
    const pointer = { x: -1, y: -1 };

    const handleResize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.width = Math.max(1, canvas.offsetWidth) * dpr;
      height = canvas.height = Math.max(1, canvas.offsetHeight) * dpr;
    };

    const onPointerMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      pointer.x = (e.clientX - rect.left) * dpr;
      pointer.y = (e.clientY - rect.top) * dpr;
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", onPointerMove, { passive: true });

    const count = 78;
    const makeTracer = (): Tracer => ({
      x: Math.random() * width,
      y: Math.random() * height,
      age: Math.random() * 140,
      maxAge: 110 + Math.random() * 120,
      speed: 0.75 + Math.random() * 0.9,
      gold: Math.random() < 0.28,
    });
    const tracers: Tracer[] = Array.from({ length: count }, makeTracer);

    if (reduced) {
      // Static subtle curl contour frame for prefers-reduced-motion
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < tracers.length; i++) {
        let tx = tracers[i]!.x;
        let ty = tracers[i]!.y;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        for (let s = 0; s < 14; s++) {
          const { vx, vy } = curlField(tx, ty, 0.4, -1, -1);
          tx += vx * 5;
          ty += vy * 5;
          ctx.lineTo(tx, ty);
        }
        ctx.strokeStyle = tracers[i]!.gold
          ? "rgba(255, 201, 40, 0.18)"
          : "rgba(242, 244, 241, 0.12)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      return () => {
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("mousemove", onPointerMove);
      };
    }

    let rafId = 0;
    let running = false;
    const start = performance.now();

    const tick = (now: number) => {
      const t = (now - start) * 0.0008;

      // Soft graphite persistence fade for organic curl ribbons
      ctx.fillStyle = "rgba(28, 29, 32, 0.09)";
      ctx.fillRect(0, 0, width, height);

      for (const p of tracers) {
        const prevX = p.x;
        const prevY = p.y;
        const { vx, vy } = curlField(p.x, p.y, t, pointer.x, pointer.y);
        p.x += vx * p.speed * 1.45;
        p.y += vy * p.speed * 1.45;
        p.age += 1;

        const lifeAlpha = Math.sin((p.age / p.maxAge) * Math.PI);
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = p.gold
          ? `rgba(255, 201, 40, ${(0.34 * lifeAlpha).toFixed(3)})`
          : `rgba(242, 244, 241, ${(0.22 * lifeAlpha).toFixed(3)})`;
        ctx.lineWidth = p.gold ? 1.4 : 1.0;
        ctx.stroke();

        if (p.age >= p.maxAge || p.x < -12 || p.x > width + 12 || p.y < -12 || p.y > height + 12) {
          Object.assign(p, makeTracer());
          p.age = 0;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    // Only draw while the hero is visible.
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.at(-1)?.isIntersecting ?? true;
      if (visible === running) return;
      running = visible;
      if (visible) rafId = requestAnimationFrame(tick);
      else cancelAnimationFrame(rafId);
    });
    observer.observe(canvas);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", onPointerMove);
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ opacity }}
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
}

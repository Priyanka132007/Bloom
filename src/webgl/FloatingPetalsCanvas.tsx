import React, { useEffect, useRef } from "react";

interface FloatingPetalsCanvasProps {
  count?: number;
  className?: string;
}

interface PetalParticle {
  x: number;
  y: number;
  size: number;
  vy: number;
  vx: number;
  angle: number;
  spin: number;
  swayPhase: number;
  swayAmp: number;
  opacity: number;
  tint: string;
}

const PETAL_COLORS = [
  "rgba(242, 198, 208, 0.72)",
  "rgba(235, 180, 194, 0.6)",
  "rgba(248, 232, 234, 0.7)",
  "rgba(224, 174, 186, 0.52)",
  "rgba(195, 206, 192, 0.42)",
];

export const FloatingPetalsCanvas: React.FC<FloatingPetalsCanvasProps> = ({
  count = 16,
  className = "",
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 1;
    let height = 1;
    const petals: PetalParticle[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seedPetals = () => {
      petals.length = 0;
      for (let i = 0; i < count; i++) {
        petals.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: 7 + Math.random() * 11,
          vy: 0.28 + Math.random() * 0.42,
          vx: (Math.random() - 0.5) * 0.25,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.015,
          swayPhase: Math.random() * Math.PI * 2,
          swayAmp: 0.35 + Math.random() * 0.55,
          opacity: 0.32 + Math.random() * 0.42,
          tint: PETAL_COLORS[i % PETAL_COLORS.length],
        });
      }
    };

    resize();
    seedPetals();

    let rafId = 0;
    let t = 0;

    const tick = () => {
      t += 0.016;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.y += p.vy;
        p.x += p.vx + Math.sin(t + p.swayPhase) * p.swayAmp;
        p.angle += p.spin;

        if (p.y > height + 24) {
          p.y = -24;
          p.x = Math.random() * width;
        }
        if (p.x < -24) p.x = width + 24;
        if (p.x > width + 24) p.x = -24;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.tint;

        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(
          p.size * 0.78,
          -p.size * 0.65,
          p.size * 0.62,
          p.size * 0.75,
          0,
          p.size * 0.9
        );
        ctx.bezierCurveTo(
          -p.size * 0.62,
          p.size * 0.75,
          -p.size * 0.78,
          -p.size * 0.65,
          0,
          -p.size
        );
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("resize", resize);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [count]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ width: "100%", height: "100%", display: "block", pointerEvents: "none" }}
    />
  );
};

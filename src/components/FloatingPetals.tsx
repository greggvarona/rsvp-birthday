'use client';

import { useEffect, useRef } from 'react';

export function FloatingPetals() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Subtle fairy-dust sparkles
    const sparkles = Array.from({ length: 20 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.1,
      vy: -0.14 - Math.random() * 0.28,
      vx: (Math.random() - 0.5) * 0.2,
      phase: Math.random() * Math.PI * 2,
      gold: Math.random() > 0.45,
    }));

    // Gentle drifting dusty-pink & ivory petals
    const petalColors = [
      'rgba(213, 157, 171, 0.36)',
      'rgba(232, 214, 195, 0.44)',
      'rgba(255, 253, 249, 0.65)',
    ];
    const petals = Array.from({ length: 14 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      rx: 3 + Math.random() * 4,
      ry: 1.8 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.28,
      vy: 0.2 + Math.random() * 0.3,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.01,
      phase: Math.random() * Math.PI * 2,
      color: petalColors[Math.floor(Math.random() * petalColors.length)],
    }));

    const frame = (t: number) => {
      ctx.clearRect(0, 0, width, height);

      for (const s of sparkles) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.y < -10) {
          s.y = height + 10;
          s.x = Math.random() * width;
        }
        if (s.x < -10) s.x = width + 10;
        if (s.x > width + 10) s.x = -10;

        const alpha = 0.2 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.002 + s.phase));
        ctx.fillStyle = s.gold
          ? `rgba(207, 165, 94, ${alpha})`
          : `rgba(213, 157, 171, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const p of petals) {
        p.x += p.vx + Math.sin(t * 0.0008 + p.phase) * 0.2;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > height + 16) {
          p.y = -14;
          p.x = Math.random() * width;
        }
        if (p.x < -16) p.x = width + 16;
        if (p.x > width + 16) p.x = -16;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} id="petal-canvas" aria-hidden="true" />;
}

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

    const colors = [
      'rgba(213, 157, 171, 0.42)', // dusty pink
      'rgba(232, 214, 195, 0.5)',  // warm beige
      'rgba(255, 253, 249, 0.7)',  // ivory white
      'rgba(169, 184, 159, 0.35)', // soft sage
    ];

    const petals = Array.from({ length: 26 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      rx: 3 + Math.random() * 4.5,
      ry: 1.8 + Math.random() * 2.6,
      vx: (Math.random() - 0.5) * 0.35,
      vy: 0.22 + Math.random() * 0.38,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.012,
      phase: Math.random() * Math.PI * 2,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const frame = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const p of petals) {
        p.x += p.vx + Math.sin(t * 0.0008 + p.phase) * 0.22;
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

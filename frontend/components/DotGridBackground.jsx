'use client';

import { useEffect, useRef } from 'react';

const SPACING = 32;
const HALF = SPACING / 2;
const BASE_RADIUS = 1.2;
const MAX_RADIUS = 3;
const REACT_DISTANCE = 160;
const REACT_SQ = REACT_DISTANCE * REACT_DISTANCE;

export default function DotGridBackground() {
  const canvasRef = useRef(null);
  const mouse = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const baseCanvas = document.createElement('canvas');
    const baseCtx = baseCanvas.getContext('2d');

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    const buildBaseGrid = () => {
      if (!baseCtx) return;
      baseCanvas.width = width * dpr;
      baseCanvas.height = height * dpr;
      baseCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      baseCtx.clearRect(0, 0, width, height);
      baseCtx.beginPath();
      for (let y = HALF; y < height; y += SPACING) {
        for (let x = HALF; x < width; x += SPACING) {
          baseCtx.moveTo(x + BASE_RADIUS, y);
          baseCtx.arc(x, y, BASE_RADIUS, 0, Math.PI * 2);
        }
      }
      baseCtx.fillStyle = 'rgba(214, 255, 63, 0.15)';
      baseCtx.fill();
    };

    const draw = () => {
      rafId = 0;
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(baseCanvas, 0, 0, width, height);

      const { x: mx, y: my } = mouse.current;
      if (mx < -REACT_DISTANCE || my < -REACT_DISTANCE) return;

      const minX = Math.max(HALF, Math.floor((mx - REACT_DISTANCE - HALF) / SPACING) * SPACING + HALF);
      const maxX = Math.min(width, mx + REACT_DISTANCE);
      const minY = Math.max(HALF, Math.floor((my - REACT_DISTANCE - HALF) / SPACING) * SPACING + HALF);
      const maxY = Math.min(height, my + REACT_DISTANCE);

      for (let y = minY; y <= maxY; y += SPACING) {
        for (let x = minX; x <= maxX; x += SPACING) {
          const dx = x - mx;
          const dy = y - my;
          const distSq = dx * dx + dy * dy;
          if (distSq >= REACT_SQ) continue;

          const t = 1 - Math.sqrt(distSq) / REACT_DISTANCE;
          const radius = BASE_RADIUS + (MAX_RADIUS - BASE_RADIUS) * t;
          const alpha = 0.15 + 0.55 * t;

          // Clear the static base dot underneath before drawing the larger highlighted dot
          ctx.clearRect(x - radius - 1, y - radius - 1, (radius + 1) * 2, (radius + 1) * 2);
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(214, 255, 63, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }
    };

    const scheduleDraw = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildBaseGrid();
      scheduleDraw();
    };

    const handleMouseMove = (e) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
      scheduleDraw();
    };

    const handleMouseLeave = () => {
      mouse.current.x = -9999;
      mouse.current.y = -9999;
      scheduleDraw();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 -z-10"
      aria-hidden="true"
    />
  );
}

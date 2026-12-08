'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import WebGLErrorBoundary from './WebGLErrorBoundary';
import { FILL_HOVER } from '@/lib/hoverFill';

const HERO_IMAGE_SRC = '/hero-portrait.png';
const DEFAULT_LIGHT = { x: 42, y: 36 };

const HeroScene = dynamic(() => import('./HeroScene'), { ssr: false });

export default function Hero() {
  const sectionRef = useRef(null);
  const portraitRef = useRef(null);
  const lightTargetRef = useRef({ ...DEFAULT_LIGHT });
  const lightCurrentRef = useRef({ ...DEFAULT_LIGHT });
  const rafIdRef = useRef(0);
  const [isHeroVisible, setIsHeroVisible] = useState(true);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsHeroVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(section);

    return () => {
      observer.disconnect();
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  const startSpotlightLoop = () => {
    if (rafIdRef.current) return;

    const tick = () => {
      const cur = lightCurrentRef.current;
      const target = lightTargetRef.current;
      const dx = target.x - cur.x;
      const dy = target.y - cur.y;

      if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05) {
        cur.x = target.x;
        cur.y = target.y;
        if (portraitRef.current) {
          portraitRef.current.style.setProperty('--lx', `${cur.x.toFixed(2)}%`);
          portraitRef.current.style.setProperty('--ly', `${cur.y.toFixed(2)}%`);
        }
        rafIdRef.current = 0;
        return;
      }

      cur.x += dx * 0.14;
      cur.y += dy * 0.14;

      if (portraitRef.current) {
        portraitRef.current.style.setProperty('--lx', `${cur.x.toFixed(2)}%`);
        portraitRef.current.style.setProperty('--ly', `${cur.y.toFixed(2)}%`);
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
  };

  const handlePortraitMouseMove = (e) => {
    const el = portraitRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    lightTargetRef.current = { x, y };
    startSpotlightLoop();
  };

  const handlePortraitMouseLeave = () => {
    lightTargetRef.current = { ...DEFAULT_LIGHT };
    startSpotlightLoop();
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative z-0 flex min-h-screen items-center overflow-hidden px-6 pt-20 pb-4"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-0 h-full min-h-screen w-full opacity-70 lg:w-1/2">
        <WebGLErrorBoundary>
          <HeroScene active={isHeroVisible} />
        </WebGLErrorBoundary>
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <div className="relative flex flex-col items-center gap-6 text-center lg:items-start lg:text-left">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-sm font-medium uppercase tracking-[0.3em] text-[var(--muted)]"
          >
            Graphic Designer
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl font-extrabold tracking-tight uppercase sm:text-6xl lg:text-7xl"
          >
            Nadil Hesara
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="max-w-xl text-lg text-[var(--muted)]"
          >
            Branding · Illustration · UI Design · Print &amp; Digital Media
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-4 flex flex-col gap-4 sm:flex-row"
          >
            <a
              href="#projects"
              className="rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-extrabold text-black transition-transform hover:scale-105"
            >
              View My Work
            </a>
            <a
              href="#contact"
              className={`rounded-full border border-white/15 px-6 py-3 text-sm font-medium ${FILL_HOVER}`}
            >
              Get In Touch
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="relative mx-auto flex w-full max-w-[24rem] items-center justify-center sm:max-w-[28rem] lg:mr-0 lg:ml-auto lg:max-w-none lg:justify-end"
        >
          <div
            ref={portraitRef}
            onMouseMove={handlePortraitMouseMove}
            onMouseLeave={handlePortraitMouseLeave}
            className="relative w-fit max-w-full select-none"
            style={{
              '--lx': `${DEFAULT_LIGHT.x}%`,
              '--ly': `${DEFAULT_LIGHT.y}%`,
            }}
          >
            {/* Dark low-exposure base silhouette */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HERO_IMAGE_SRC}
              alt="Nadil Hesara"
              draggable={false}
              className="block h-auto max-h-[80vh] w-auto max-w-full brightness-[0.22] contrast-[1.14] saturate-[0.8]"
            />

            {/* Interactive spotlight layer: focused on face at rest, follows cursor on hover */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HERO_IMAGE_SRC}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full brightness-[0.95] contrast-[1.08]"
              style={{
                maskImage:
                  'radial-gradient(circle at var(--lx) var(--ly), rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 18%, rgba(0,0,0,0.2) 38%, rgba(0,0,0,0) 60%)',
                WebkitMaskImage:
                  'radial-gradient(circle at var(--lx) var(--ly), rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 18%, rgba(0,0,0,0.2) 38%, rgba(0,0,0,0) 60%)',
              }}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

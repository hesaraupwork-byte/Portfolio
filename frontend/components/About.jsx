'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  HiOutlineArrowDownTray,
  HiOutlineArrowUpRight,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineComputerDesktop,
  HiOutlineFilm,
  HiOutlineMapPin,
  HiOutlinePaintBrush,
  HiOutlineSparkles,
} from 'react-icons/hi2';
import Timeline from './Timeline';
import { EXPERIENCE, EDUCATION } from '@/lib/resumeData';
import { FILL_HOVER } from '@/lib/hoverFill';

const ABOUT_PHOTOS = [
  { src: '/about/photo-1.jpg', position: 'object-center' },
  { src: '/about/photo-2.jpg', position: 'object-[center_18%]' },
  { src: '/about/photo-3.jpg', position: 'object-top' },
];

const CORE_SERVICES = [
  {
    icon: HiOutlineSparkles,
    title: 'Brand Identity',
    desc: 'Logos, visual systems & brand guidelines',
  },
  {
    icon: HiOutlinePaintBrush,
    title: 'Social Media Design',
    desc: 'Campaign visuals & scroll-stopping posts',
  },
  {
    icon: HiOutlineFilm,
    title: 'Motion & Video',
    desc: 'Logo animation & dynamic video editing',
  },
  {
    icon: HiOutlineComputerDesktop,
    title: 'UI & Digital Visuals',
    desc: 'Modern interfaces & digital media assets',
  },
];

export default function About() {
  const [photoIndex, setPhotoIndex] = useState(0);

  const currentPhoto = ABOUT_PHOTOS[photoIndex];
  const prevPhoto = () =>
    setPhotoIndex((i) => (i - 1 + ABOUT_PHOTOS.length) % ABOUT_PHOTOS.length);
  const nextPhoto = () =>
    setPhotoIndex((i) => (i + 1) % ABOUT_PHOTOS.length);

  return (
    <section id="about" className="mx-auto w-full max-w-6xl px-6 py-12 sm:py-14">
      <motion.h2
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6 }}
        className="text-5xl font-extrabold tracking-tight uppercase sm:text-7xl"
      >
        <span className="text-[var(--foreground)]">about</span>{' '}
        <span className="text-[var(--accent)]">me</span>
      </motion.h2>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
        {/* Interactive Photo Switcher Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="lg:col-span-5"
        >
          <div className="group relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-colors duration-300 hover:border-[var(--accent)]/40">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentPhoto.src}
                src={currentPhoto.src}
                alt="Nadil Hesara"
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className={`h-full w-full object-cover ${currentPhoto.position}`}
              />
            </AnimatePresence>

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/25" />

            {/* Floating Agency Badge */}
            <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full border border-white/15 bg-black/65 px-3.5 py-1.5 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)] shadow-[0_0_8px_#39FF14]" />
              <span className="text-xs font-medium text-[var(--foreground)]">
                Founder — Nax Marketing Agency
              </span>
            </div>

            {/* Bottom Location + Photo Controls */}
            <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-3 py-1.5 text-xs text-[var(--foreground)] backdrop-blur-md">
                <HiOutlineMapPin className="shrink-0 text-sm text-[var(--accent)]" />
                <span>Mount Lavinia, LK</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prevPhoto}
                  aria-label="Previous photo"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/65 text-sm text-[var(--foreground)] backdrop-blur-md transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <HiOutlineChevronLeft />
                </button>
                <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-2.5 py-2 backdrop-blur-md">
                  {ABOUT_PHOTOS.map((photo, idx) => (
                    <button
                      key={photo.src}
                      type="button"
                      onClick={() => setPhotoIndex(idx)}
                      aria-label={`View photo ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === photoIndex
                          ? 'w-5 bg-[var(--accent)]'
                          : 'w-1.5 bg-white/40 hover:bg-white/70'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={nextPhoto}
                  aria-label="Next photo"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/65 text-sm text-[var(--foreground)] backdrop-blur-md transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <HiOutlineChevronRight />
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Bio, Core Services & CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="flex flex-col lg:col-span-7"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)] sm:text-xs sm:tracking-[0.25em]">
            Designing visuals that stop the scroll &amp; build brands
          </p>

          <p className="mt-4 text-justify text-sm leading-relaxed text-[var(--muted)] hyphens-auto sm:text-base">
            I&apos;m{' '}
            <strong className="font-semibold text-[var(--foreground)]">
              Nadil Hesara
            </strong>
            , a Graphic Designer and Digital Artist focused on creative visual
            design, branding, social media content, vector illustration, and
            photo manipulation.
          </p>

          <p className="mt-3 text-justify text-sm leading-relaxed text-[var(--muted)] hyphens-auto sm:text-base">
            My work spans from{' '}
            <strong className="font-semibold text-[var(--foreground)]">
              logo animation
            </strong>{' '}
            to{' '}
            <strong className="font-semibold text-[var(--foreground)]">
              social media marketing
            </strong>
            . I&apos;m also the owner of{' '}
            <strong className="font-semibold text-[var(--foreground)]">
              Nax Marketing Agency
            </strong>
            , combining clean typography and thoughtful color to craft visuals
            that make an impact.
          </p>

          {/* Core Services Grid */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {CORE_SERVICES.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="group flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 transition-colors duration-300 hover:border-[var(--accent)]/50 hover:bg-white/[0.04]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)]/10 text-lg text-[var(--accent)] transition-colors group-hover:bg-[var(--accent)] group-hover:text-black">
                  <Icon />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">
                    {title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--muted)]">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="mt-7 flex flex-nowrap items-center gap-2 sm:gap-3">
            <a
              href="#contact"
              className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--accent)] px-3 py-2.5 text-[11px] font-extrabold text-black transition-transform hover:scale-105 min-[380px]:text-xs sm:flex-none sm:gap-2 sm:px-6 sm:py-3 sm:text-sm"
            >
              <span>Let&apos;s Work Together</span>
              <HiOutlineArrowUpRight className="shrink-0 text-sm sm:text-base" />
            </a>
            <a
              href="/resume.pdf"
              download
              className={`inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 px-3 py-2.5 text-[11px] font-medium min-[380px]:text-xs sm:flex-none sm:gap-2 sm:px-6 sm:py-3 sm:text-sm ${FILL_HOVER}`}
            >
              <HiOutlineArrowDownTray className="shrink-0 text-sm sm:text-base" />
              <span>Download Resume</span>
            </a>
          </div>
        </motion.div>
      </div>

      <Timeline experience={EXPERIENCE} education={EDUCATION} />
    </section>
  );
}

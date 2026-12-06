'use client';

import { motion } from 'framer-motion';
import {
  HiOutlineAcademicCap,
  HiOutlineArrowUpRight,
  HiOutlineBriefcase,
  HiOutlineSparkles,
} from 'react-icons/hi2';
import { CATEGORIES } from '@/lib/categories';

function TimelineList({ title, icon: Icon, items }) {
  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-black shadow-[0_0_18px_-2px_rgba(57,255,20,0.5)]">
          <Icon className="text-lg" />
        </span>
        <h3 className="text-lg font-extrabold tracking-tight text-[var(--foreground)] uppercase">
          {title}
        </h3>
      </div>

      <ol className="relative mt-5 flex flex-col gap-2.5 border-l border-white/10 pl-6">
        {items.map((item, i) => (
          <motion.li
            key={`${item.title}-${item.org}-${i}`}
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="group relative rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 transition-colors duration-300 hover:border-[var(--accent)]/60 hover:bg-white/[0.05]"
          >
            <span className="absolute top-1/2 -left-[30px] h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-[var(--accent)] shadow-[0_0_10px_2px_rgba(57,255,20,0.6)] transition-transform duration-300 group-hover:scale-125" />
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--foreground)]">
                  {item.title}
                </p>
                {item.org && (
                  <p className="mt-0.5 text-xs text-[var(--muted)]">{item.org}</p>
                )}
              </div>
              {item.badge && (
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                    item.badge === 'Founder'
                      ? 'border-[var(--accent)]/50 bg-[var(--accent)]/15 text-[var(--accent)]'
                      : 'border-white/15 bg-white/[0.04] text-[var(--muted)]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

export default function Timeline({ experience, education }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6 }}
      className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-start"
    >
      <TimelineList
        title="Experience"
        icon={HiOutlineBriefcase}
        items={experience}
      />

      <div className="flex flex-col gap-6">
        <TimelineList
          title="Education"
          icon={HiOutlineAcademicCap}
          items={education}
        />

        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5 transition-colors duration-300 hover:border-[var(--accent)]/40">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <HiOutlineSparkles className="text-base text-[var(--accent)]" />
              <h4 className="text-sm font-bold tracking-wide text-[var(--foreground)] uppercase">
                Creative Focus
              </h4>
            </div>
            <a
              href="#projects"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] transition-opacity hover:opacity-80"
            >
              <span>View Work</span>
              <HiOutlineArrowUpRight className="text-sm" />
            </a>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {CATEGORIES.map((category) => (
              <span
                key={category}
                className="rounded-full border border-white/15 bg-white/[0.03] px-3 py-1 text-xs text-[var(--muted)]"
              >
                {category}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

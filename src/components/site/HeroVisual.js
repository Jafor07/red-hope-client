"use client";

import { motion } from "framer-motion";
import BloodBadge from "./BloodBadge";

/**
 * Decorative "blood bridge" illustration for the home page hero: an O-
 * universal donor card floating between a posted request and an accepted
 * donor. Purely visual, so the whole block is hidden from screen readers.
 */
export default function HeroVisual() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex aspect-[5/4] w-full max-w-md select-none items-center justify-center lg:max-w-lg"
    >
      {/* Subtle organic field */}
      <div className="absolute inset-[5%] rounded-[42%_58%_55%_45%] border border-white/[0.10] rotate-6" />
      <div className="absolute inset-[21%] rounded-[58%_42%_48%_52%] border border-white/[0.08] -rotate-6" />
      <div className="absolute inset-[35%] rounded-full bg-primary/20 shadow-[0_0_50px_rgba(180,18,47,0.16)]" />
      {["left-[12%] top-[30%] h-9 w-12 rotate-12", "right-[15%] top-[24%] h-7 w-10 -rotate-12", "bottom-[22%] left-[20%] h-6 w-9 rotate-[28deg]", "bottom-[18%] right-[24%] h-10 w-14 -rotate-[18deg]"].map((classes, index) => (
        <motion.span
          key={classes}
          animate={{ y: [0, index % 2 ? 7 : -7, 0], x: [0, index % 2 ? -3 : 3, 0] }}
          transition={{ duration: 5 + index, repeat: Infinity, ease: "easeInOut" }}
          className={`absolute ${classes} rounded-[50%] border border-[#F5A5B2]/25 bg-gradient-to-br from-[#F4A0AC]/35 to-[#B4122F]/20 shadow-[inset_2px_2px_5px_rgba(255,255,255,0.12)]`}
        />
      ))}

      {/* Centre card */}
      <div className="relative z-10 w-60 rounded-box border border-white/20 bg-white p-5 text-secondary shadow-2xl sm:w-64 sm:p-6">
        <div className="flex items-center gap-4">
          <BloodBadge group="O-" size="lg" tone="primary" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
              Universal donor
            </p>
            <p className="mt-1 font-display text-base font-bold leading-snug sm:text-lg">
              O− red cells can help every blood group
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
            <span
              key={group}
              className="rounded-full bg-base-200 px-2 py-0.5 text-[11px] font-semibold text-secondary/70"
            >
              {group}
            </span>
          ))}
        </div>
      </div>

      {/* Floating status chips */}
      <div className="absolute left-0 top-5 z-20 flex items-center gap-2 rounded-box border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-white backdrop-blur-sm sm:top-7">
        <span className="h-2 w-2 rounded-full bg-[#fbbf24]" />
        Request posted · B+
      </div>

      <div className="absolute bottom-5 right-0 z-20 flex items-center gap-2 rounded-box border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-white backdrop-blur-sm sm:bottom-7">
        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#0f766e]">
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3">
            <path
              fillRule="evenodd"
              d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z"
              clipRule="evenodd"
            />
          </svg>
        </span>
        Donor accepted
      </div>
    </div>
  );
}

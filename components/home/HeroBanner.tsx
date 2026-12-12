
import Link from "next/link";

import {
  ArrowRight,
  Box,
  Gamepad2,
  Globe,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

export default function HeroBanner() {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl border border-violet-500/20 bg-linear-to-br from-[#241449] via-[#172554] to-[#101827] px-5 py-10 sm:px-8 sm:py-14 xl:px-12">

      {/* Background Decorations */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-violet-500/15 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-0 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl"
      />

      <div className="relative grid items-center gap-10 lg:grid-cols-[1.25fr_0.75fr]">

        {/* Hero Content */}
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-400/10 px-3 py-2 text-[11px] font-semibold text-violet-300 sm:text-xs">
            <Sparkles size={14} />
            Free Online Gaming Platform
          </div>

          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl xl:text-6xl">
            Play. Enjoy.

            <span className="block text-cyan-300">
              Repeat.
            </span>
          </h1>

          <p className="mt-5 max-w-lg text-sm leading-7 text-slate-300 sm:text-base">
            Your next gaming adventure starts here.
            Discover classic 2D games and immersive
            3D experiences, directly in your browser.
          </p>

          {/* Action Buttons */}
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/games"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-950/30 transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
            >
              <Gamepad2 size={18} />
              Explore Games
              <ArrowRight size={16} />
            </Link>

            <Link
              href="/games?type=3d"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              <Box size={18} />
              Explore 3D
            </Link>
          </div>

          {/* Platform Benefits */}
          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-xs font-medium text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Zap size={15} className="text-amber-400" />
              Free to Play
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Globe size={15} className="text-cyan-400" />
              Browser Based
            </span>

            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck
                size={15}
                className="text-emerald-400"
              />
              No Registration
            </span>
          </div>
        </div>

        {/* Hero Artwork */}
        <div
          aria-hidden="true"
          className="relative mx-auto flex aspect-square w-full max-w-[260px] items-center justify-center sm:max-w-[300px]"
        >
          <div className="absolute inset-0 rounded-full border border-violet-400/20" />

          <div className="absolute inset-5 rounded-full border border-cyan-400/20" />

          <div className="absolute inset-10 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="relative flex aspect-square w-3/4 rotate-[-8deg] items-center justify-center rounded-[2.5rem] border border-white/15 bg-linear-to-br from-violet-500/30 to-cyan-500/10 shadow-2xl shadow-violet-950/50 backdrop-blur-sm">

            <Gamepad2
              size={120}
              strokeWidth={1.4}
              className="text-white drop-shadow-xl"
            />

            <div className="absolute -right-5 top-5 flex h-12 w-12 rotate-12 items-center justify-center rounded-xl border border-white/15 bg-slate-900/80 shadow-xl">
              <Zap
                size={24}
                className="text-amber-400"
              />
            </div>

            <div className="absolute -bottom-4 -left-4 flex h-12 w-12 -rotate-12 items-center justify-center rounded-xl border border-white/15 bg-slate-900/80 shadow-xl">
              <Box
                size={24}
                className="text-cyan-400"
              />
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

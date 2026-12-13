
"use client";

import { Suspense } from "react";
import { Gamepad2 } from "lucide-react";

import {
  mainNavigation,
  personalNavigation,
} from "@/config/navigation";

import NavItem from "@/components/layout/NavItem";

interface SidebarContentProps {
  onNavigate?: () => void;
}

function NavigationSkeleton() {
  return (
    <div
      className="space-y-2"
      aria-hidden="true"
    >
      {Array.from({
        length:
          mainNavigation.length +
          personalNavigation.length,
      }).map((_, index) => (
        <div
          key={index}
          className="h-11 animate-pulse rounded-xl bg-card"
        />
      ))}
    </div>
  );
}

export function SidebarContent({
  onNavigate,
}: SidebarContentProps) {
  return (
    <div className="flex min-h-full flex-col p-4">

      <Suspense fallback={<NavigationSkeleton />}>

        {/* Main Navigation */}
        <nav aria-label="Discover navigation">
          <h2 className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted">
            Discover
          </h2>

          <div className="space-y-1">
            {mainNavigation.map((item) => (
              <NavItem
                key={item.href}
                label={item.label}
                href={item.href}
                icon={item.icon}
                onClick={onNavigate}
              />
            ))}
          </div>
        </nav>

        <div className="my-6 border-t border-border" />

        {/* Personal Navigation */}
        <nav aria-label="Personal library">
          <h2 className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted">
            Your Library
          </h2>

          <div className="space-y-1">
            {personalNavigation.map((item) => (
              <NavItem
                key={item.href}
                label={item.label}
                href={item.href}
                icon={item.icon}
                onClick={onNavigate}
              />
            ))}
          </div>
        </nav>

      </Suspense>

      {/* Sidebar Information Card */}
      <div className="mt-auto pt-8">
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">

          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-violet-400">
            <Gamepad2 size={22} />
          </div>

          <h3 className="text-sm font-semibold text-foreground">
            Free to Play
          </h3>

          <p className="mt-2 text-xs leading-relaxed text-muted">
            No downloads. No registration.
            Just open your browser and play.
          </p>

        </div>
      </div>

    </div>
  );
}


export default function Sidebar() {
  return (
    <aside
      aria-label="Desktop sidebar"
      className="
        sticky top-[calc(5rem+env(safe-area-inset-top,0px))]
        hidden
        h-[calc(100dvh-5rem-env(safe-area-inset-top,0px))]
        w-56 shrink-0
        self-start overflow-y-auto
        overscroll-contain
        border-r border-border
        bg-surface
        lg:block
        xl:w-64
      "
    >
      <SidebarContent />
    </aside>
  );
}



"use client";

import Link from "next/link";

import {
  Gamepad2,
  Joystick,
  Box,
} from "lucide-react";

import { useSearchParams } from "next/navigation";

const tabs = [
  {
    label: "All Games",
    value: "all",
    icon: Gamepad2,
  },
  {
    label: "2D Games",
    value: "2d",
    icon: Joystick,
  },
  {
    label: "3D Games",
    value: "3d",
    icon: Box,
  },
] as const;

export default function GameTypeTabs() {
  const searchParams = useSearchParams();

  const type = searchParams.get("type");

  const activeType =
    type === "2d" || type === "3d"
      ? type
      : "all";

  return (
    <nav
      aria-label="Game type"
      className="flex flex-wrap items-center gap-2"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;

        const isActive =
          activeType === tab.value;

        const params = new URLSearchParams(
          searchParams.toString()
        );

        if (tab.value === "all") {
          params.delete("type");
        } else {
          params.set("type", tab.value);
        }

        const query = params.toString();

        const href = query
          ? `/games?${query}`
          : "/games";

        return (
          <Link
            key={tab.value}
            href={href}
            aria-current={
              isActive ? "page" : undefined
            }
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
              isActive
                ? "border-primary bg-primary text-white"
                : "border-border bg-surface text-muted hover:bg-card hover:text-foreground"
            }`}
          >
            <Icon size={17} />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

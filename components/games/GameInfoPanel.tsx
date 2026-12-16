"use client";

import { useState } from "react";
import { BookOpen, Info, Keyboard, Lightbulb, CheckCircle2, ChevronDown } from "lucide-react";
import type { Game } from "@/types/game";

type Section = "how" | "about" | "controls" | "tips";

export default function GameInfoPanel({ game }: { game: Game }) {
  const [active, setActive] = useState<Section | null>(null);
  const tabs: { id: Section; label: string; icon: typeof BookOpen }[] = [
    { id: "how", label: "How to Play", icon: BookOpen },
    { id: "about", label: "About", icon: Info },
    { id: "controls", label: "Controls & Rules", icon: Keyboard },
    { id: "tips", label: "Tips & Tricks", icon: Lightbulb },
  ];
  const tips = game.tips ?? game.features ?? [];
  const isSnake = game.slug === "snake";

  return (
    <div
      className={`border-t ${isSnake ? "border-emerald-400/20 bg-[#04151a]" : "border-border bg-card/40"}`}
      aria-label={`${game.title} game information`}
    >
      <div className="p-3 sm:p-4">
        <p className={`mb-3 text-xs font-semibold uppercase tracking-wider ${isSnake ? "text-emerald-300" : "text-muted"}`}>Game information</p>
        <div className="flex flex-wrap gap-2" aria-label="Game information buttons">
          {tabs.map(({ id, label, icon: Icon }) => {
            const isActive = active === id;
            return (
              <button
                key={id}
                type="button"
                aria-expanded={isActive}
                aria-controls={`game-info-${game.slug}-${id}`}
                onClick={() => setActive(isActive ? null : id)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 ${isSnake
                  ? isActive
                    ? "border-emerald-300 bg-emerald-400/15 text-emerald-100 shadow-[0_0_18px_rgba(16,185,129,0.22)] focus-visible:ring-emerald-300"
                    : "border-emerald-400/35 bg-[#06232a] text-cyan-100 shadow-[inset_0_0_12px_rgba(16,185,129,0.08)] hover:border-emerald-300/80 hover:bg-[#08313a] focus-visible:ring-emerald-300"
                  : isActive
                    ? "border-primary bg-primary/10 text-foreground focus-visible:ring-primary"
                    : "border-border bg-surface text-muted hover:border-primary/50 hover:text-foreground focus-visible:ring-primary"}`}
              >
                <Icon size={16} aria-hidden="true" className={isSnake ? "text-emerald-300" : ""} />
                {label}
                <ChevronDown size={14} aria-hidden="true" className={`transition-transform ${isActive ? "rotate-180" : ""}`} />
              </button>
            );
          })}
        </div>
      </div>

      {active && (
        <div id={`game-info-${game.slug}-${active}`} className="border-t border-border px-4 py-4 sm:px-5 sm:py-5" aria-live="polite">
          {active === "about" && (
            <div className="space-y-3">
              <h3 className="font-semibold text-foreground">About {game.title}</h3>
              <p className="text-sm leading-7 text-muted">{game.longDescription ?? game.description}</p>
              {Boolean(game.features?.length) && (
                <ul className="grid gap-2 sm:grid-cols-2">
                  {game.features?.map(item => <li key={item} className="flex gap-2 text-sm text-muted"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-400" />{item}</li>)}
                </ul>
              )}
            </div>
          )}
          {active === "how" && (
            <div>
              <h3 className="mb-4 font-semibold text-foreground">How to Play</h3>
              {game.instructions?.length ? (
                <ol className="space-y-3">{game.instructions.map((item, i) => <li key={`${i}-${item}`} className="flex items-start gap-3 text-sm leading-6 text-muted"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-xs font-bold text-violet-400">{i + 1}</span><span>{item}</span></li>)}</ol>
              ) : <p className="text-sm text-muted">Instructions will be available soon.</p>}
            </div>
          )}
          {active === "controls" && (
            <div>
              <h3 className="mb-4 font-semibold text-foreground">Game Controls & Rules</h3>
              {game.controls?.length ? (
                <div className="space-y-2">{game.controls.map(item => <div key={`${item.input}-${item.action}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3"><kbd className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground">{item.input}</kbd><span className="text-sm text-muted">{item.action}</span></div>)}</div>
              ) : <p className="text-sm text-muted">Controls will be available soon.</p>}
              {game.status === "coming-soon" && <p className="mt-3 text-xs text-muted">These controls and rules are preliminary and may change before release.</p>}
            </div>
          )}
          {active === "tips" && (
            <div>
              <h3 className="mb-4 font-semibold text-foreground">Tips & Tricks</h3>
              {tips.length ? <ul className="space-y-3">{tips.map((tip, i) => <li key={`${i}-${tip}`} className="flex items-start gap-2 text-sm leading-6 text-muted"><Lightbulb size={16} className="mt-1 shrink-0 text-amber-400" />{tip}</li>)}</ul> : <p className="text-sm text-muted">Tips will be added soon.</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

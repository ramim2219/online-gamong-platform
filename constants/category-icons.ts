
export const categoryColors: Record<
  string,
  string
> = {
  arcade: "bg-violet-500/15 text-violet-400",

  puzzle: "bg-cyan-500/15 text-cyan-400",

  racing: "bg-orange-500/15 text-orange-400",

  sports: "bg-emerald-500/15 text-emerald-400",

  board: "bg-amber-500/15 text-amber-400",

  casual: "bg-pink-500/15 text-pink-400",

  action: "bg-rose-500/15 text-rose-400",
};

export function getCategoryColor(
  slug: string
): string {
  return (
    categoryColors[slug] ??
    "bg-primary/15 text-violet-400"
  );
}

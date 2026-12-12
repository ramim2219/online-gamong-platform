
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { Category } from "@/types/category";

import CategoryIcon from "@/components/shared/CategoryIcon";

import {
  getCategoryColor,
} from "@/constants/category-icons";

interface CategoryCardProps {
  category: Category;
  gameCount: number;
}

export default function CategoryCard({
  category,
  gameCount,
}: CategoryCardProps) {
  const color = getCategoryColor(
    category.slug
  );

  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group relative flex h-full min-w-0 flex-col rounded-2xl border border-border bg-surface p-3 transition-all duration-300 hover:border-primary/40 hover:bg-card motion-safe:hover:-translate-y-1 sm:p-5"
    >

      <ArrowUpRight
        size={16}
        aria-hidden="true"
        className="absolute right-3 top-3 text-muted transition-colors group-hover:text-violet-400 sm:right-4 sm:top-4"
      />

      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-14 sm:w-14 sm:rounded-2xl ${color}`}
      >
        <CategoryIcon
          icon={category.icon}
          size={25}
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </div>

      <h2 className="mt-4 wrap-break-word text-base font-bold text-foreground transition-colors group-hover:text-violet-400 sm:text-lg">
        {category.name}
      </h2>

      <p className="mt-2 flex-1 wrap-break-word text-xs leading-relaxed text-muted sm:text-sm">
        {category.description}
      </p>

      <div className="mt-4 border-t border-border pt-3">

        <span className="text-xs font-semibold text-violet-400">
          {gameCount}{" "}
          {gameCount === 1 ? "Game" : "Games"}
        </span>

      </div>

    </Link>
  );
}

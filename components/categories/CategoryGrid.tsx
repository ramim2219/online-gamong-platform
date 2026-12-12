
import type { Category } from "@/types/category";

import CategoryCard from "@/components/categories/CategoryCard";

type CategoryWithGameCount = Category & {
  gameCount: number;
};

interface CategoryGridProps {
  categories: CategoryWithGameCount[];

  className?: string;
}

export default function CategoryGrid({
  categories,
  className = "",
}: CategoryGridProps) {
  return (
    <div
      className={[
        "grid w-full min-w-0",

        "grid-cols-1",

        "min-[360px]:grid-cols-2",

        "md:grid-cols-3",

        "xl:grid-cols-4",

        "gap-3 sm:gap-4 xl:gap-5",

        className,
      ].join(" ")}
    >
      {categories.map((category) => (
        <CategoryCard
          key={category.id}
          category={category}
          gameCount={category.gameCount}
        />
      ))}
    </div>
  );
}

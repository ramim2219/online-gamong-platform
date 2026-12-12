
import Link from "next/link";

import { ArrowUpRight } from "lucide-react";

import { categories } from "@/data/categories";

import {
  getCategoryColor,
} from "@/constants/category-icons";

import CategoryIcon from "@/components/shared/CategoryIcon";
import SectionHeader from "@/components/shared/SectionHeader";

export default function CategorySection() {
  return (
    <section
      aria-labelledby="category-section-title"
      className="w-full min-w-0"
    >

      {/* Section Header */}
      <SectionHeader
        title="Explore Categories"
        description="Discover your favorite type of game."
        href="/categories"
      />

      {/* Category Grid */}
      <div
        className="
          grid min-w-0
          grid-cols-2
          gap-3
          min-[480px]:grid-cols-3
          lg:grid-cols-4
          xl:grid-cols-5
          2xl:grid-cols-7
          sm:gap-4
        "
      >

        {categories.map((category) => {
          const color = getCategoryColor(
            category.slug
          );

          return (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              aria-label={`Explore ${category.name} games`}
              className="
                group relative
                flex h-full min-w-0
                flex-col items-center
                rounded-2xl
                border border-border
                bg-surface
                px-2 py-4
                text-center
                transition-all duration-300
                hover:border-primary/40
                hover:bg-card
                motion-safe:hover:-translate-y-1
                sm:px-3 sm:py-5
              "
            >

              {/* Arrow Icon */}
              <ArrowUpRight
                size={15}
                aria-hidden="true"
                className="
                  absolute right-2.5 top-2.5
                  text-muted
                  opacity-0
                  transition-opacity
                  group-hover:opacity-100
                "
              />

              {/* Category Icon */}
              <div
                className={`
                  flex h-11 w-11
                  shrink-0
                  items-center justify-center
                  rounded-xl
                  transition-transform duration-300
                  motion-safe:group-hover:scale-110
                  sm:h-12 sm:w-12
                  ${color}
                `}
              >
                <CategoryIcon
                  icon={category.icon}
                  size={24}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </div>

              {/* Category Name */}
              <h3
                className="
                  mt-3 w-full min-w-0
                  wrap-break-word
                  text-sm font-semibold
                  leading-snug
                  text-foreground
                  transition-colors
                  group-hover:text-violet-400
                "
              >
                {category.name}
              </h3>

              {/* Category Description */}
              <p
                className="
                  mt-1 w-full min-w-0
                  line-clamp-2
                  wrap-break-word
                  text-[11px]
                  leading-relaxed
                  text-muted
                "
              >
                {category.description}
              </p>

            </Link>
          );
        })}

      </div>

    </section>
  );
}

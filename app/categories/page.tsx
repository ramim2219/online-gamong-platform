
import type { Metadata } from "next";
import { LayoutGrid } from "lucide-react";

import Container from "@/components/shared/Container";
import Breadcrumb from "@/components/shared/Breadcrumb";
import PageHeader from "@/components/shared/PageHeader";

import CategoryGrid from "@/components/categories/CategoryGrid";

import {
  getCategoriesWithGameCount,
} from "@/lib/category-utils";

export const metadata: Metadata = {
  title: "Game Categories",
  description:
    "Explore arcade, puzzle, racing, sports, board, casual and action game categories.",
};

export default function CategoriesPage() {
  const categories =
    getCategoriesWithGameCount();

  return (
    <Container className="space-y-7 py-6 sm:space-y-9 sm:py-8">

      <Breadcrumb
        items={[
          { label: "Categories" },
        ]}
      />

      <PageHeader
        title="Game Categories"
        description="Find your favorite gaming genre. Explore our collection of exciting game categories."
        icon={<LayoutGrid size={32} />}
      >
        <span className="text-sm font-semibold text-violet-300">
          {categories.length} Game Categories
        </span>
      </PageHeader>

      <section>
        <h2 className="mb-5 text-xl font-bold text-foreground sm:text-2xl">
          Browse Categories
        </h2>

        <CategoryGrid categories={categories} />
      </section>

    </Container>
  );
}

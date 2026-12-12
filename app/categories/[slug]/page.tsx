
import type { Metadata } from "next";

import { Suspense } from "react";

import { notFound } from "next/navigation";

import Container from "@/components/shared/Container";
import Breadcrumb from "@/components/shared/Breadcrumb";
import PageHeader from "@/components/shared/PageHeader";
import CategoryIcon from "@/components/shared/CategoryIcon";
import EmptyState from "@/components/shared/EmptyState";

import GameGrid from "@/components/games/GameGrid";

import {
  getAllCategories,
  getCategoryBySlug,
} from "@/lib/category-utils";

import {
  getPublicGamesByCategory,
} from "@/lib/game-utils";

interface CategoryPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams() {
  return getAllCategories().map((category) => ({
    slug: category.slug,
  }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;

  const category = getCategoryBySlug(slug);

  if (!category) {
    return {
      title: "Category Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return {
    title: `${category.name} Games`,

    description: `Explore free online ${category.name.toLowerCase()} games. ${category.description}`,

    openGraph: {
      title: `${category.name} Games`,
      description: category.description,
      type: "website",
    },
  };
}

function CategoryPageSkeleton() {
  return (
    <Container className="space-y-7 py-6 sm:py-8">
      <div
        role="status"
        aria-label="Loading category"
        className="animate-pulse space-y-7"
      >
        <div className="h-4 w-48 rounded bg-card" />

        <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
          <div className="h-14 w-14 rounded-xl bg-card" />

          <div className="h-7 w-48 rounded bg-card" />

          <div className="h-4 w-full max-w-lg rounded bg-card" />
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-5">
          {Array.from({ length: 5 }).map(
            (_, index) => (
              <div
                key={index}
                className="space-y-3 rounded-2xl border border-border bg-surface p-3"
              >
                <div className="aspect-video rounded-xl bg-card" />

                <div className="h-4 w-3/4 rounded bg-card" />

                <div className="h-3 w-full rounded bg-card" />
              </div>
            )
          )}
        </div>
      </div>
    </Container>
  );
}

async function CategoryPageContent({
  params,
}: CategoryPageProps) {
  const { slug } = await params;

  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const games = getPublicGamesByCategory(
    category.slug
  );

  return (
    <Container className="space-y-7 py-6 sm:space-y-9 sm:py-8">
      <Breadcrumb
        items={[
          {
            label: "Categories",
            href: "/categories",
          },
          {
            label: category.name,
          },
        ]}
      />

      <PageHeader
        title={`${category.name} Games`}
        description={category.description}
        icon={
          <CategoryIcon
            icon={category.icon}
            size={32}
            aria-hidden="true"
          />
        }
      >
        <span className="text-sm font-semibold text-violet-300">
          {games.length}{" "}
          {games.length === 1
            ? "Game"
            : "Games"}
        </span>
      </PageHeader>

      {games.length > 0 ? (
        <GameGrid games={games} />
      ) : (
        <EmptyState
          title="No Games Available"
          description={`There are no ${category.name.toLowerCase()} games available yet. New games are coming soon.`}
          actionLabel="Explore All Games"
          actionHref="/games"
        />
      )}
    </Container>
  );
}

export default function CategoryPage({
  params,
}: CategoryPageProps) {
  return (
    <Suspense fallback={<CategoryPageSkeleton />}>
      <CategoryPageContent params={params} />
    </Suspense>
  );
}

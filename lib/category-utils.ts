
import { categories } from "@/data/categories";

import {
  getPublicGamesByCategory,
} from "@/lib/game-utils";

export function getAllCategories() {
  return [...categories];
}

export function getCategoryBySlug(slug: string) {
  return categories.find(
    (category) => category.slug === slug
  );
}

export function getCategoryGameCount(slug: string) {
  return getPublicGamesByCategory(slug).length;
}

export function getCategoriesWithGameCount() {
  return categories.map((category) => ({
    ...category,
    gameCount: getCategoryGameCount(
      category.slug
    ),
  }));
}

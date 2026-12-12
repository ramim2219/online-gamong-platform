
import Container from "@/components/shared/Container";

import HeroBanner from "@/components/home/HeroBanner";
import CategorySection from "@/components/home/CategorySection";

import FeaturedGames from "@/components/home/FeaturedGames";
import PopularGames from "@/components/home/PopularGames";
import NewGames from "@/components/home/NewGames";

import Games2DSection from "@/components/home/Games2DSection";
import Games3DSection from "@/components/home/Games3DSection";

import ComingSoonGames from "@/components/home/ComingSoonGames";

export default function HomePage() {
  return (
    <Container className="space-y-10 py-6 sm:space-y-12 sm:py-8">

      {/* Hero Banner */}
      <HeroBanner />

      {/* Game Categories */}
      <CategorySection />

      {/* Featured Games */}
      <FeaturedGames />

      {/* Popular Games */}
      <PopularGames />

      {/* Recently Released Games */}
      <NewGames />

      {/* 2D Games */}
      <Games2DSection />

      {/* 3D Games */}
      <Games3DSection />

      {/* Upcoming Games */}
      <ComingSoonGames />

    </Container>
  );
}

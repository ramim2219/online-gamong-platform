
"use client";

import Link from "next/link";
import {
  Menu,
  Search,
  Heart,
  History,
  X,
} from "lucide-react";

import { useState } from "react";

import Logo from "@/components/shared/Logo";
import SearchBar from "@/components/shared/SearchBar";

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({
  onMenuClick,
}: HeaderProps) {
  const [showMobileSearch, setShowMobileSearch] =
    useState(false);

  return (
    <header className="sticky top-0 z-40 w-full min-w-0 border-b border-border bg-surface/95 backdrop-blur-xl">

      <div className="safe-area-top">

        <div className="flex h-16 min-w-0 items-center gap-1.5 px-2 sm:gap-4 sm:px-5 lg:h-20 lg:px-6">

          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            aria-haspopup="dialog"
            className="touch-target flex shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-card hover:text-foreground lg:hidden"
          >
            <Menu size={23} aria-hidden="true" />
          </button>

          <div className="min-w-0 flex-1 md:flex-none">
            <Logo />
          </div>

          <div className="mx-auto hidden min-w-0 max-w-xl flex-1 md:block">
            <SearchBar />
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">

            <button
              type="button"
              onClick={() =>
                setShowMobileSearch((value) => !value)
              }
              aria-label={
                showMobileSearch
                  ? "Close search"
                  : "Open search"
              }
              aria-expanded={showMobileSearch}
              aria-controls={
                showMobileSearch
                  ? "mobile-header-search"
                  : undefined
              }
              className="touch-target flex items-center justify-center rounded-xl text-muted transition-colors hover:bg-card hover:text-foreground md:hidden"
            >
              {showMobileSearch ? (
                <X size={22} aria-hidden="true" />
              ) : (
                <Search size={22} aria-hidden="true" />
              )}
            </button>

            <Link
              href="/favorites"
              aria-label="Favorites"
              title="Favorites"
              className="touch-target hidden items-center justify-center rounded-xl border border-border bg-card text-muted transition-colors hover:border-primary hover:text-foreground sm:flex"
            >
              <Heart size={21} aria-hidden="true" />
            </Link>

            <Link
              href="/recently-played"
              aria-label="Recently played"
              title="Recently played"
              className="touch-target hidden items-center justify-center rounded-xl border border-border bg-card text-muted transition-colors hover:border-primary hover:text-foreground lg:flex"
            >
              <History size={21} aria-hidden="true" />
            </Link>

          </div>
        </div>

      </div>

      {showMobileSearch && (
        <div
          id="mobile-header-search"
          className="border-t border-border px-3 py-3 md:hidden"
        >
          <SearchBar
            onSearch={() => setShowMobileSearch(false)}
          />
        </div>
      )}

    </header>
  );
}

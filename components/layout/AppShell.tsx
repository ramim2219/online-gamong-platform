
"use client";

import { useCallback, useState } from "react";
import type { ReactNode } from "react";

import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import MobileMenu from "@/components/layout/MobileMenu";
import MobileNav from "@/components/layout/MobileNav";

interface AppShellProps {
  children: ReactNode;
  footer: ReactNode;
}

export default function AppShell({
  children,
  footer,
}: AppShellProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] =
    useState(false);

  const openMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(true);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  return (
    <div className="flex min-h-dvh w-full min-w-0 flex-col bg-background text-foreground">

      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[60] -translate-y-24 rounded-lg bg-primary px-4 py-3 text-white focus:translate-y-0"
      >
        Skip to content
      </a>

      <Header onMenuClick={openMobileMenu} />

      <div className="flex w-full min-w-0 flex-1">

        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">

          <main
            id="main-content"
            tabIndex={-1}
            className="w-full min-w-0 flex-1"
          >
            {children}
          </main>

          {footer}

        </div>

      </div>

      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={closeMobileMenu}
      />

      <MobileNav />

    </div>
  );
}

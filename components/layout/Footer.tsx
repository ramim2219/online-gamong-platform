
import Link from "next/link";
import { Gamepad2 } from "lucide-react";

import { siteConfig } from "@/config/site";
import { footerNavigation } from "@/config/navigation";
import Container from "@/components/shared/Container";

export default function Footer() {
  const currentYear = 2026;

  return (
    <footer className="border-t border-border bg-surface">

      <Container className="py-10">

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3">

          {/* Website Information */}
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
                <Gamepad2 size={23} />
              </div>

              <span className="text-lg font-bold text-foreground">
                {siteConfig.name}
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Discover and play free online 2D and 3D games
              directly in your browser. No downloads,
              no registration. Just play and have fun.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="mb-4 text-sm font-semibold text-foreground">
              Quick Links
            </h2>

            <nav
              aria-label="Footer quick links"
              className="flex flex-col items-start gap-3"
            >
              <Link
                href="/games"
                className="text-sm text-muted hover:text-violet-400"
              >
                All Games
              </Link>

              <Link
                href="/games?type=2d"
                className="text-sm text-muted hover:text-violet-400"
              >
                2D Games
              </Link>

              <Link
                href="/games?type=3d"
                className="text-sm text-muted hover:text-violet-400"
              >
                3D Games
              </Link>

              <Link
                href="/categories"
                className="text-sm text-muted hover:text-violet-400"
              >
                Categories
              </Link>
            </nav>
          </div>

          {/* Legal Links */}
          <div>
            <h2 className="mb-4 text-sm font-semibold text-foreground">
              Information
            </h2>

            <nav
              aria-label="Footer information"
              className="flex flex-col items-start gap-3"
            >
              {footerNavigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm text-muted hover:text-violet-400"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

        </div>

        {/* Copyright */}
        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">

          <p>
            © {currentYear} {siteConfig.name}.
            All rights reserved.
          </p>

          <p>
            Play. Enjoy. Repeat.
          </p>

        </div>

      </Container>
    </footer>
  );
}

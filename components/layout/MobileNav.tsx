
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { mobileNavigation } from "@/config/navigation";

export default function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="
        fixed inset-x-0 bottom-0 z-40
        border-t border-border
        bg-surface/95 backdrop-blur-xl
        pb-[env(safe-area-inset-bottom)]
        lg:hidden
      "
    >
      <div className="grid h-16 grid-cols-4">

        {mobileNavigation.map((item) => {
          const Icon = item.icon;

          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`
                relative flex flex-col
                items-center justify-center gap-1
                transition-colors
                ${
                  isActive
                    ? "text-violet-400"
                    : "text-muted hover:text-foreground"
                }
              `}
            >
              {isActive && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-primary" />
              )}

              <Icon size={22} strokeWidth={1.9} />

              <span className="text-[10px] font-medium">
                {item.label}
              </span>
            </Link>
          );
        })}

      </div>
    </nav>
  );
}


"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { isActiveRoute } from "@/lib/navigation-utils";

interface NavItemProps {
  label: string;
  href: string;
  icon: LucideIcon;
  onClick?: () => void;
}

export default function NavItem({
  label,
  href,
  icon: Icon,
  onClick,
}: NavItemProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isActive = isActiveRoute(
    pathname,
    href,
    searchParams.toString()
  );

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={isActive ? "page" : undefined}
      className={`
        group flex w-full items-center gap-3
        rounded-xl px-3 py-3
        text-sm font-medium
        transition-colors duration-200
        ${
          isActive
            ? "bg-primary/15 text-violet-300"
            : "text-muted hover:bg-card hover:text-foreground"
        }
      `}
    >
      <Icon
        size={20}
        strokeWidth={1.8}
        className={
          isActive
            ? "text-violet-400"
            : "group-hover:text-foreground"
        }
      />

      <span>{label}</span>

      {isActive && (
        <span className="ml-auto h-5 w-1 rounded-full bg-primary" />
      )}
    </Link>
  );
}

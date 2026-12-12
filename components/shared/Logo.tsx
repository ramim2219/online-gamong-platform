
import Link from "next/link";
import { Gamepad2 } from "lucide-react";
import { siteConfig } from "@/config/site";

export default function Logo() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-3"
      aria-label={`${siteConfig.name} Home`}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
        <Gamepad2 size={24} strokeWidth={2.2} />
      </div>

      <div className="flex flex-col">
        <span className="text-lg font-bold leading-tight text-foreground">
          {siteConfig.name}
        </span>

        <span className="text-xs text-muted">
          Play. Enjoy. Repeat.
        </span>
      </div>
    </Link>
  );
}

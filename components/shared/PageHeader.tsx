
import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description: string;
  icon?: ReactNode;
  children?: ReactNode;
}

export default function PageHeader({
  title,
  description,
  icon,
  children,
}: PageHeaderProps) {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl border border-primary/20 bg-linear-to-br from-[#241449] via-[#172554] to-surface p-6 sm:p-8 lg:p-10">

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl"
      />

      <div className="relative">
        <div className="flex items-center gap-4">
          {icon && (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-violet-300 sm:h-16 sm:w-16">
              {icon}
            </div>
          )}

          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
            {title}
          </h1>
        </div>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          {description}
        </p>

        {children && (
          <div className="mt-6">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}

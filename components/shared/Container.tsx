
import type { ReactNode } from "react";

interface ContainerProps {
  children: ReactNode;

  className?: string;

  fluid?: boolean;
}

export default function Container({
  children,
  className = "",
  fluid = false,
}: ContainerProps) {
  return (
    <div
      className={[
        "mx-auto w-full min-w-0",

        fluid
          ? "max-w-none"
          : "max-w-[1600px]",

        "px-3 sm:px-5 md:px-6 xl:px-8",

        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
}

import type { Metadata } from "next";
import Container from "@/components/shared/Container";

export const metadata: Metadata = {
  title: "Recently Played",
  robots: {
    index: false,
    follow: true,
  },
};

export default function Page() {
  return (
    <Container className="py-10">
      <section className="rounded-2xl border border-border bg-surface p-8">
        <h1 className="text-3xl font-bold text-foreground">
          Recently Played
        </h1>

        <p className="mt-4 text-muted">
          This page is currently under development.
        </p>
      </section>
    </Container>
  );
}


import type { Metadata, Viewport } from "next";
import "./globals.css";

import { siteConfig } from "@/config/site";
import AppShell from "@/components/layout/AppShell";
import Footer from "@/components/layout/Footer";
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b0f19",
  colorScheme: "dark",
};
export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} - Play Free Online Games`,
    template: `%s | ${siteConfig.name}`,
  },

  description: siteConfig.description,

  keywords: [
    "online games",
    "free games",
    "browser games",
    "HTML5 games",
    "2D games",
    "3D games",
    "arcade games",
    "puzzle games",
    "racing games",
    "casual games",
  ],

  applicationName: siteConfig.name,

  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="min-h-dvh antialiased">
        <AppShell footer={<Footer />}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}

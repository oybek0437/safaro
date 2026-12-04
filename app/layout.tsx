import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { FooterNote } from "@/components/FooterNote";
import { SiteFooter } from "@/components/SiteFooter";
import { ToolDock } from "@/components/ToolDock";
import { THEME_INIT_SCRIPT } from "@/lib/theme";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext", "cyrillic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Safaro — Discover Central Asia",
    template: "%s · Safaro",
  },
  description:
    "Discover Uzbekistan with Safaro: historic Silk Road cities, Uzbek cuisine, food streets, modern Tashkent and a free trip planner.",
  applicationName: "Safaro",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Safaro", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f7fb" },
    { media: "(prefers-color-scheme: dark)", color: "#071321" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" className={`${manrope.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full bg-bg font-sans text-fg">
        <Providers>
          <Header />
          <main id="main" className="min-h-[60vh]">
            {children}
          </main>
          <SiteFooter />
          <ToolDock />
          <FooterNote />
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}

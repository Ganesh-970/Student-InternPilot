import type { Metadata, Viewport } from "next";
import "./globals.css";
import { APP_CONFIG } from "@/lib/config";
import { AppProviders } from "@/components/providers";

export const metadata: Metadata = {
  title: `${APP_CONFIG.APP_NAME} — ${APP_CONFIG.TAGLINE}`,
  description: APP_CONFIG.DESCRIPTION,
  manifest: "/manifest.json",
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: `${APP_CONFIG.APP_NAME} — ${APP_CONFIG.TAGLINE}`,
    description: APP_CONFIG.DESCRIPTION,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0C0506",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground overflow-x-hidden">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}

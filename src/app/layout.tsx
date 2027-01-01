import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { resolveRobotsPolicy, resolveSiteUrl } from "@/lib/site-url";
import "./globals.css";

const siteUrl = resolveSiteUrl();

export const metadata: Metadata = {
  metadataBase: siteUrl,
  alternates: {
    canonical: "/",
  },
  applicationName: "Tapal",
  title: {
    default: "Tapal",
    template: "%s | Tapal",
  },
  description: "Tapal is an open-source, local-first mail app in development.",
  robots: resolveRobotsPolicy(siteUrl),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl.origin,
    siteName: "Tapal",
    title: "Tapal",
    description: "Tapal is an open-source, local-first mail app in development.",
  },
  twitter: {
    card: "summary",
    title: "Tapal",
    description: "Tapal is an open-source, local-first mail app in development.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <a className="skipLink" href="#main-content">
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}

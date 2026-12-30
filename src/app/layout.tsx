import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  applicationName: "Tapal",
  title: {
    default: "Tapal",
    template: "%s | Tapal",
  },
  description: "Tapal is an open-source, local-first mail app in development.",
  openGraph: {
    type: "website",
    locale: "en_US",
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

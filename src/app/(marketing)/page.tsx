import Image from "next/image";
import Link from "next/link";
import { ProductWindowHero } from "@/components/product-window-hero";
import styles from "./home.module.css";

const CAPABILITY_PILLARS = [
  {
    title: "Local-first & zero lock-in",
    body: "Mail, calendar, contacts, and files stay on your device first. Optional external routes for link checks, contacts enrichment, cloud file handoff, connectors, and non-Matrix calling are disabled by default.",
  },
  {
    title: "Optional text-only AI (v1)",
    body: "Writing tools for translation, proofreading, and tone or length rewrites are off by default. Use a supported OS model or an explicitly consented private Tapal Server; attachment AI is excluded in v1.",
  },
  {
    title: "Stop receipts & close protection",
    body: "Stopped requests keep 90-day local receipts, interrupted restores follow conservative hold-and-reconcile checks, unsaved compose drafts prompt before closing, and historical metadata is never silently backfilled.",
  },
  {
    title: "Portable encrypted transfer",
    body: "Move local workspace data with an encrypted transfer bundle first, an optional direct QR end-to-end session with zero Tapal relay servers, or OS Share sheet fallback when file saving is unavailable.",
  },
  {
    title: "Store & signed GitHub releases",
    body: "Store builds use platform store updates, and direct desktop builds use signed GitHub Releases (alpha, beta, stable). Public journal-authenticated export claims remain held until a dedicated CI release signer is chosen.",
  },
  {
    title: "Frosted Glass across devices",
    body: "Built with frosted blurred Glass across Light and Dark themes, High Contrast neutral 2px boundaries for passive Daily Brief metrics, and native layouts across desktop, phone, tablet, foldables, watches, and XR.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroInner}>
          <div className={styles.heroIntro}>
            <Image
              className={styles.mark}
              src="/tapal-bird-logo.svg"
              alt="Tapal bird emblem"
              width={84}
              height={87}
              priority
            />
            <p className={styles.kicker}>Mail-first · Local-first · Open source</p>
            <h1 id="hero-title">Tapal</h1>
            <p className={styles.summary}>
              Tapal is an open-source mail app in active development, designed around calm reading,
              transparent local control, and explicit opt-in connectivity.
            </p>
            <div className={styles.ctaGroup}>
              <a className={styles.primaryCta} href="#capabilities">
                Explore architecture
              </a>
              <Link className={styles.secondaryCta} href="/privacy">
                Privacy status
              </Link>
              <Link className={styles.secondaryCta} href="/terms">
                Terms status
              </Link>
            </div>
          </div>

          <ProductWindowHero />
        </div>
      </section>

      <section
        id="capabilities"
        className={styles.capabilities}
        aria-labelledby="capabilities-title"
      >
        <div className={styles.capabilitiesInner}>
          <header className={styles.capabilitiesHeader}>
            <p className={styles.sectionLabel}>Product direction</p>
            <h2 id="capabilities-title">Mail comes first, with clear boundaries.</h2>
            <p className={styles.capabilitiesLead}>
              Tapal is built under Apache-2.0 while an optional separate private server handles only
              explicitly consented gateway capabilities.
            </p>
          </header>

          <div className={styles.cardGrid}>
            {CAPABILITY_PILLARS.map((pillar) => (
              <article key={pillar.title} className={styles.featureCard}>
                <h3>{pillar.title}</h3>
                <p>{pillar.body}</p>
              </article>
            ))}
          </div>

          <aside className={styles.trustStrip} aria-labelledby="trust-status-title">
            <div>
              <h3 id="trust-status-title">Preliminary legal &amp; release status</h3>
              <p>
                This Website provides public project status and health endpoints only and hosts no
                user accounts. Privacy and Terms pages carry preliminary copy pending legal counsel
                review.
              </p>
            </div>
            <div className={styles.trustLinks}>
              <Link className={styles.trustLink} href="/privacy">
                Privacy notice (Preliminary)
              </Link>
              <Link className={styles.trustLink} href="/terms">
                Service terms (Preliminary)
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

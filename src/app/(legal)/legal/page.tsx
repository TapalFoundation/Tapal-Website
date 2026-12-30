import type { Metadata } from "next";
import Link from "next/link";
import styles from "../legal.module.css";

export const metadata: Metadata = {
  title: "Licenses, Source & Release Information (Preliminary)",
  description:
    "Open-source license status, Tapal Foundation trademark/bird emblem notice, third-party notice separation, and pre-release provenance.",
  robots: { index: false, follow: false },
};

const LEGAL_SECTIONS = [
  {
    heading: "1. Client repository licensing (Apache-2.0)",
    body: "The public Tapal client source tree is licensed under the Apache License, Version 2.0. Authoritative license texts and dependency attributions ship directly with each tagged source tree and packaged build.",
  },
  {
    heading: "2. Tapal Foundation mark rights",
    body: "Tapal Foundation retains redistributable rights to the Tapal bird mark (Logo/Tapal.svg) across the App, Website, and official documentation. Redistributed third-party builds remain subject to standard trademark attribution rules.",
  },
  {
    heading: "3. Third-party notices & binary provenance",
    body: "Third-party libraries (including .NET, Avalonia, SkiaSharp, MailKit/MimeKit, SQLCipher, and Next.js dependencies) remain under their respective upstream licenses and are tracked in REUSE / NOTICE manifests prior to public binary redistribution.",
  },
  {
    heading: "4. Separation from internal engineering evidence",
    body: "Public release checksums, SBOMs, and license inventories are published independently from internal audit drafts once verified release artifacts are cut.",
  },
];

export default function LegalPage() {
  return (
    <article className={styles.legal}>
      <aside className={styles.noticeBanner} aria-label="Preliminary legal notice">
        <span className={styles.noticeTag}>Preliminary Notice · Canonical Publisher Review Pending</span>
        <p>
          Final license bundles, third-party binary attributions, and signed release links are
          published alongside each verified release tag.
        </p>
      </aside>

      <h1>Licenses, source &amp; release information</h1>
      <p className={styles.legalLead}>
        Authoritative licensing boundaries, brand rights, and source provenance for the Tapal
        project.
      </p>

      <div className={styles.sectionList}>
        {LEGAL_SECTIONS.map((section) => (
          <section key={section.heading} className={styles.sectionCard}>
            <h2>{section.heading}</h2>
            <p>{section.body}</p>
          </section>
        ))}
      </div>

      <nav className={styles.actionsRow} aria-label="Related navigation">
        <Link className={styles.actionButton} href="/privacy">
          Read Preliminary Privacy
        </Link>
        <Link className={styles.actionButton} href="/terms">
          Read Preliminary Terms
        </Link>
        <Link className={styles.actionButton} href="/">
          Back to Home
        </Link>
      </nav>
    </article>
  );
}

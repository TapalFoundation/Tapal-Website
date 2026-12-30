import type { Metadata } from "next";
import Link from "next/link";
import styles from "../legal.module.css";

export const metadata: Metadata = {
  title: "Service terms (Preliminary)",
  description: "Preliminary development-stage terms and release status for Tapal, pending legal counsel review.",
  robots: { index: false, follow: false },
};

const TERMS_SECTIONS = [
  {
    heading: "1. Website scope",
    body: "This Website offers informational status for the Tapal project and does not provide hosted mail accounts or consumer service subscriptions.",
  },
  {
    heading: "2. Release & update channels",
    body: "App releases target store-managed updates through the Apple App Store, Google Play, and Microsoft Store alongside signed GitHub Releases (alpha, beta, stable) for direct desktop installs. Public claims of journal-authenticated exports remain held until a dedicated CI release signer is selected.",
  },
  {
    heading: "3. Draft safety, v1 scope & restore expectations",
    body: "Unsaved compose windows display an explicit close confirmation before discarding text, and interrupted sync or restore operations use conservative hold-and-reconcile checks rather than silent overwrites. S/MIME and OpenPGP in v1 preserve raw MIME bytes and direct users to provider fallback; live Matrix chat, WebRTC calls, and spatial/wearable hosts belong to the Tapal v2 Roadmap.",
  },
  {
    heading: "4. Open-source software & brand rights",
    body: "The Tapal client repositories are published under the Apache-2.0 license, separate from any optional private Tapal Server components. Tapal Foundation owns redistributable rights to the Tapal bird mark (Logo/Tapal.svg).",
  },
];

export default function TermsPage() {
  return (
    <article className={styles.legal}>
      <aside className={styles.noticeBanner} aria-label="Preliminary document notice">
        <span className={styles.noticeTag}>Preliminary Notice · Pending Legal Counsel Review</span>
        <p>
          This development-stage summary is not a final commercial or consumer legal agreement. Final
          terms, jurisdictional disclosures, and support commitments await legal counsel review.
        </p>
      </aside>

      <h1>Service terms (Preliminary)</h1>
      <p className={styles.legalLead}>
        Clear expectations for pre-release Tapal software, official distribution channels, and
        open-source project boundaries.
      </p>

      <div className={styles.sectionList}>
        {TERMS_SECTIONS.map((section) => (
          <section key={section.heading} className={styles.sectionCard}>
            <h2>{section.heading}</h2>
            <p>{section.body}</p>
          </section>
        ))}
      </div>

      <nav className={styles.actionsRow} aria-label="Related navigation">
        <Link className={styles.actionButton} href="/">
          Back to Home
        </Link>
        <Link className={styles.actionButton} href="/privacy">
          Read Preliminary Privacy
        </Link>
      </nav>
    </article>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import styles from "../../../(legal)/legal.module.css";

export const metadata: Metadata = {
  title: "Get Started Safely & Support Status",
  description:
    "How Tapal distinguishes initial setup, connected empty inboxes, partial sync coverage, and unavailable access, plus current support boundaries.",
  robots: { index: false, follow: false },
};

const GET_STARTED_SECTIONS = [
  {
    heading: "1. Calm three-step visual welcome & privacy choices",
    body: "First launch walks calmly through three visual highlights with expand-on-demand Terms and Privacy, a WhatsApp-style encrypted backup destination selector, and a quick start to connect Gmail, iCloud Mail, Outlook, or IMAP, explore offline sample mail, or start empty.",
  },
  {
    heading: "2. User-controlled encrypted backups & Innvt One preview",
    body: "Choose whether encrypted settings backups stay strictly on this device or mirror to Apple iCloud Drive, Google Drive, Microsoft OneDrive, or any custom folder and drive you trust. Normal mail workflows never require an Innvt account; optional Innvt One cloud sync is marked Coming Soon.",
  },
  {
    heading: "3. Deterministic startup, What's New, and honest read states",
    body: "Returning launches open straight into your workspace with zero welcome flash, while app updates present concise benefit cards once per version. Read-feedback banners clearly separate Initial Loading, Known Empty, Filtered No Matches, Partial Coverage, and Retained Stale Data.",
  },
  {
    heading: "4. Draft safety, Undo, Stop receipts & security reporting",
    body: "Unsaved compose windows confirm before closing, local Stop requests retain 90-day privacy-safe receipts, interrupted restores hold safely, and monitored public consumer support and confidential security intake channels will publish alongside the first signed public release.",
  },
];

export default function GetStartedPage() {
  return (
    <article className={styles.legal}>
      <aside className={styles.noticeBanner} aria-label="Setup and support notice">
        <span className={styles.noticeTag}>Getting Started Guide · Support Intake Pending Release</span>
        <p>
          These instructions describe Tapal&apos;s onboarding and recovery model and will be
          reviewed alongside final packaged release notes before general availability.
        </p>
      </aside>

      <h1>Get started safely</h1>
      <p className={styles.legalLead}>
        Clear account setup, truthful inbox state feedback, and local-first recovery without
        surprises.
      </p>

      <div className={styles.sectionList}>
        {GET_STARTED_SECTIONS.map((section) => (
          <section key={section.heading} className={styles.sectionCard}>
            <h2>{section.heading}</h2>
            <p>{section.body}</p>
          </section>
        ))}
      </div>

      <nav className={styles.actionsRow} aria-label="Related navigation">
        <Link className={styles.actionButton} href="/features">
          View capabilities
        </Link>
        <Link className={styles.actionButton} href="/privacy">
          Privacy overview
        </Link>
        <Link className={styles.actionButton} href="/">
          Back to Home
        </Link>
      </nav>
    </article>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import styles from "../legal.module.css";

export const metadata: Metadata = {
  title: "Privacy information (Preliminary)",
  description: "Preliminary development-stage privacy overview for Tapal, pending legal counsel review.",
  robots: { index: false, follow: false },
};

const PRIVACY_SECTIONS = [
  {
    heading: "1. On-device mail processing",
    body: "The Tapal app processes mail, calendar, contacts, and attachment metadata on your device and connects directly to the mail providers you configure.",
  },
  {
    heading: "2. Optional external routes & v1 boundaries",
    body: "Optional external helpers—link reputation checks, external contacts enrichment, large-file cloud handoff, and third-party app connectors—are generic user-configured routes, disabled by default with no vendor lock-in. Live Matrix chat and WebRTC/TURN/SFU calling are deferred to Tapal v2, and v1 S/MIME or OpenPGP payloads use explicit provider fallback.",
  },
  {
    heading: "3. Optional text-only v1 AI",
    body: "V1 AI features are off by default and limited to text-only translation, proofreading, and rewriting via a supported OS model or an explicitly consented private Tapal Server. Attachment-bearing AI requests are excluded from v1.",
  },
  {
    heading: "4. Local transfer, Stop receipts, and honest restore",
    body: "Workspace transfer prioritizes an encrypted local bundle and optional QR direct end-to-end transfer without any Tapal relay server, with OS Share sheet fallback when file save is unavailable. Local Stop receipts remain on device for 90 days, interrupted restores hold and reconcile conservatively, and historical metadata is never silently backfilled.",
  },
  {
    heading: "5. Website boundary",
    body: "This Website is static informational documentation plus an operational health endpoint. It collects no user sign-ins, hosts no mail storage, and awaits final legal counsel sign-off.",
  },
];

export default function PrivacyPage() {
  return (
    <article className={styles.legal}>
      <aside className={styles.noticeBanner} aria-label="Preliminary document notice">
        <span className={styles.noticeTag}>Preliminary Notice · Pending Legal Counsel Review</span>
        <p>
          This page reflects Tapal&apos;s current development architecture and approved design
          principles. It is preliminary copy awaiting final legal counsel review before general
          publication.
        </p>
      </aside>

      <h1>Privacy information (Preliminary)</h1>
      <p className={styles.legalLead}>
        Tapal is built so normal local mail, offline reading, and direct provider sync work without
        sending content to Tapal infrastructure.
      </p>

      <div className={styles.sectionList}>
        {PRIVACY_SECTIONS.map((section) => (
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
        <Link className={styles.actionButton} href="/terms">
          Read Preliminary Terms
        </Link>
      </nav>
    </article>
  );
}

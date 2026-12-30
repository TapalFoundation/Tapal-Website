import type { Metadata } from "next";
import Link from "next/link";
import styles from "../../(legal)/legal.module.css";

export const metadata: Metadata = {
  title: "Features & Boundaries (Development Preview)",
  description:
    "Explore Tapal's local-first mail, calendar, tasks, journal, cleaning, subscriptions, helpers, and optional text-only v1 AI boundaries.",
  robots: { index: false, follow: false },
};

const FEATURE_SECTIONS = [
  {
    heading: "Mail, focus modes, and safe reading (TAP-05 / TAP-07)",
    body: "Switch cleanly between Classic, Focus, and Grouped views with explicit All Mail scope staging (Sent/Drafts separate from Junk/Trash), external-image sender trust controls, and durable compose draft recovery.",
  },
  {
    heading: "Calendar, Tasks, Journal, and Awaiting Replies (TAP-13 to TAP-17)",
    body: "Inspect Distinct Agenda, Day, Week, and Month views with direct DateTimeField navigation, reply-deadline watches separate from send queued states, and bidirectional Mail/Task/Journal source links.",
  },
  {
    heading: "Subscriptions, Rules, Quick Actions, and Cleaning (TAP-11 / TAP-12)",
    body: "Review mailing lists and future routing rules before saving, run local reversible Quick Action macros with dry-run previews, and inspect exact 10,000-entry bounded Cleaning batches with durable Stop receipts.",
  },
  {
    heading: "Calm visual onboarding, backups, and instant launch",
    body: "A distraction-free first-run experience with expandable Terms & Privacy, WhatsApp-style encrypted backup destination selection (This Device, iCloud Drive, Google Drive, OneDrive, or Custom Folder, with optional Innvt One Cloud Sync marked Coming Soon), deterministic zero-flash returning launch, and one-time What's New benefit highlights after updates.",
  },
  {
    heading: "Local Helpers & optional text-only v1 AI (TAP-20)",
    body: "Local MCP Helpers require explicit user Preview, per-tool scope grants, and one-time tokens. Optional AI features stay off by default and are scoped in v1 to text-only translation, proofreading, and rewriting via supported OS models or an explicitly consented private Tapal Server. Extended spatial/wearable hardware hosts and live Matrix chat or WebRTC calling are deferred to Tapal v2.",
  },
];

export default function FeaturesPage() {
  return (
    <article className={styles.legal}>
      <aside className={styles.noticeBanner} aria-label="Development scope notice">
        <span className={styles.noticeTag}>Active Development · Feature Direction</span>
        <p>
          Descriptions on this page reflect Tapal&apos;s implemented architecture and ongoing
          milestone checks. Capability availability depends on each platform release and configured
          provider account.
        </p>
      </aside>

      <h1>Mail and connected workflows</h1>
      <p className={styles.legalLead}>
        Built around calm reading, deterministic local workflows, and explicit consent before data
        leaves your device.
      </p>

      <div className={styles.sectionList}>
        {FEATURE_SECTIONS.map((section) => (
          <section key={section.heading} className={styles.sectionCard}>
            <h2>{section.heading}</h2>
            <p>{section.body}</p>
          </section>
        ))}
      </div>

      <nav className={styles.actionsRow} aria-label="Related navigation">
        <Link className={styles.actionButton} href="/download">
          Preview availability
        </Link>
        <Link className={styles.actionButton} href="/free-and-open-source">
          Free &amp; Open Source guarantee
        </Link>
        <Link className={styles.actionButton} href="/">
          Back to Home
        </Link>
      </nav>
    </article>
  );
}

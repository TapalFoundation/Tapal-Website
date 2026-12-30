import type { Metadata } from "next";
import Link from "next/link";
import styles from "../../(legal)/legal.module.css";

export const metadata: Metadata = {
  title: "Free App & Open-Source Boundaries",
  description:
    "How Tapal keeps core mail, calendar, contacts, tasks, and local hosting modes permanently free and open-source under Apache-2.0.",
  robots: { index: false, follow: false },
};

const OPEN_SOURCE_SECTIONS = [
  {
    heading: "1. Permanent Apache-2.0 core client",
    body: "The Tapal client applications are developed under the Apache-2.0 license. Core email, offline reading, IMAP/Gmail/Microsoft Graph direct connections, Calendar, Tasks, Contacts, Journal, Rules, Quick Actions, and encrypted local transfer work with zero Innvt account or subscription.",
  },
  {
    heading: "2. Sovereign hosting modes with zero lock-in",
    body: "Choose Local Only by default, or explicitly opt into a self-hosted Personal Server, Organization Server, or Federated topology. Switching requires clear confirmation and keeps your local databases and drafts intact if any external server is unreachable.",
  },
  {
    heading: "3. Separation from optional private Tapal Server",
    body: "Any optional private Tapal Server gateway is maintained separately from the public open-source client repositories. No paid subscription tier or pricing table is active or required to run the App.",
  },
];

export default function FreeAndOpenSourcePage() {
  return (
    <article className={styles.legal}>
      <aside className={styles.noticeBanner} aria-label="Open-source commitment notice">
        <span className={styles.noticeTag}>Apache-2.0 Client · No Compulsory Account</span>
        <p>
          Normal local mail, productivity tools, and direct provider sync remain free without a
          commercial account, telemetry gate, or activation server.
        </p>
      </aside>

      <h1>Free App, transparent boundaries</h1>
      <p className={styles.legalLead}>
        Open-source client foundations kept distinct from optional external or self-hosted
        services.
      </p>

      <div className={styles.sectionList}>
        {OPEN_SOURCE_SECTIONS.map((section) => (
          <section key={section.heading} className={styles.sectionCard}>
            <h2>{section.heading}</h2>
            <p>{section.body}</p>
          </section>
        ))}
      </div>

      <nav className={styles.actionsRow} aria-label="Related navigation">
        <Link className={styles.actionButton} href="/features">
          Explore workflows
        </Link>
        <Link className={styles.actionButton} href="/legal">
          Licenses &amp; notices
        </Link>
        <Link className={styles.actionButton} href="/">
          Back to Home
        </Link>
      </nav>
    </article>
  );
}

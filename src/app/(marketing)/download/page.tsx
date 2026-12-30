import type { Metadata } from "next";
import Link from "next/link";
import styles from "../../(legal)/legal.module.css";

export const metadata: Metadata = {
  title: "Download & Platform Requirements (Pre-Release)",
  description:
    "Pre-release download status, platform target matrix, and future store/signed release channels for Tapal.",
  robots: { index: false, follow: false },
};

const AVAILABILITY_SECTIONS = [
  {
    heading: "1. Pre-release status — no public installer published yet",
    body: "Tapal is currently in active engineering verification. No public download URL, binary checksum, or notarized retail installer is published on this Website yet.",
  },
  {
    heading: "2. Planned distribution channels",
    body: "Store builds will distribute and update through Apple App Store (macOS, iOS, iPadOS), Google Play, and Microsoft Store. Direct desktop builds will use signed GitHub Releases across alpha, beta, and stable channels with immutable manifest digests.",
  },
  {
    heading: "3. Journal-authenticated export posture",
    body: "Claims of journal-authenticated public source exports remain held until an isolated CI release signer and externally witnessed monotonic log are operational.",
  },
  {
    heading: "4. Target device families (v1 vs v2 Roadmap)",
    body: "Tapal v1 targets desktop (macOS, Windows; Linux as a development target), Website, and mobile (iPhone, iPad, Android phone & tablet) with responsive Frosted Blurred Glass. Extended spatial, wrist, and foldable device hosts (Foldables, watchOS, Wear OS, visionOS, Android XR) are cleanly tracked on the post-v1 Tapal v2 Roadmap.",
  },
];

export default function DownloadPage() {
  return (
    <article className={styles.legal}>
      <aside className={styles.noticeBanner} aria-label="Download availability notice">
        <span className={styles.noticeTag}>Download Deferred · No Signed Public Artifact Yet</span>
        <p>
          Public downloads activate only when backed by a signed versioned release artifact,
          verified SHA-256 checksums, and completed platform qualification gates.
        </p>
      </aside>

      <h1>Preview availability &amp; platform requirements</h1>
      <p className={styles.legalLead}>
        Transparent release readiness before you install, verify signatures, or migrate a profile.
      </p>

      <div className={styles.sectionList}>
        {AVAILABILITY_SECTIONS.map((section) => (
          <section key={section.heading} className={styles.sectionCard}>
            <h2>{section.heading}</h2>
            <p>{section.body}</p>
          </section>
        ))}
      </div>

      <nav className={styles.actionsRow} aria-label="Related navigation">
        <Link className={styles.actionButton} href="/help/get-started">
          How setup works
        </Link>
        <Link className={styles.actionButton} href="/legal">
          Licenses &amp; source notices
        </Link>
        <Link className={styles.actionButton} href="/">
          Back to Home
        </Link>
      </nav>
    </article>
  );
}

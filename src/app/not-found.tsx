import Link from "next/link";
import styles from "./(legal)/legal.module.css";

export default function NotFound() {
  return (
    <section className={styles.legal} aria-labelledby="not-found-title">
      <h1 id="not-found-title">Page not found</h1>
      <p className={styles.legalLead}>The address does not match a Tapal Website page.</p>
      <nav className={styles.actionsRow} aria-label="Recovery navigation">
        <Link className={styles.actionButton} href="/">
          Return to Tapal
        </Link>
        <Link className={styles.actionButton} href="/privacy">
          Privacy status
        </Link>
        <Link className={styles.actionButton} href="/terms">
          Terms status
        </Link>
      </nav>
    </section>
  );
}

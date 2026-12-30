import Image from "next/image";
import Link from "next/link";
import styles from "./site-shell.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerBrandBlock}>
          <span className={styles.footerBrandTitle}>
            <Image src="/tapal-bird-logo.svg" alt="" width={20} height={21} />
            <span>Tapal</span>
          </span>
          <p className={styles.footerNote}>
            Tapal Foundation · Open-source local-first mail app in active development.
          </p>
        </div>
        <nav className={styles.footerLinks} aria-label="Legal and product navigation">
          <Link className={styles.navLink} href="/">
            Home
          </Link>
          <Link className={styles.navLink} href="/features">
            Features
          </Link>
          <Link className={styles.navLink} href="/download">
            Download
          </Link>
          <Link className={styles.navLink} href="/free-and-open-source">
            Open Source
          </Link>
          <Link className={styles.navLink} href="/help/get-started">
            Get Started
          </Link>
          <Link className={styles.navLink} href="/privacy">
            Privacy status
          </Link>
          <Link className={styles.navLink} href="/terms">
            Terms status
          </Link>
          <Link className={styles.navLink} href="/legal">
            Legal &amp; licenses
          </Link>
        </nav>
      </div>
    </footer>
  );
}

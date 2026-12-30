import Image from "next/image";
import Link from "next/link";
import styles from "./site-shell.module.css";

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link className={styles.brand} href="/" aria-label="Tapal home">
          <Image src="/tapal-bird-logo.svg" alt="" width={30} height={31} priority />
          <span>Tapal</span>
        </Link>
        <nav className={styles.navigation} aria-label="Primary navigation">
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
            Privacy
          </Link>
          <Link className={styles.navLink} href="/terms">
            Terms
          </Link>
          <Link className={styles.navLink} href="/legal">
            Legal
          </Link>
        </nav>
      </div>
    </header>
  );
}

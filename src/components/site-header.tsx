import Image from "next/image";
import Link from "next/link";
import styles from "./site-shell.module.css";

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link className={styles.brand} href="/" aria-label="Tapal home">
          <Image src="/tapal-bird-logo.svg" alt="" width={30} height={30} priority />
          <span>Tapal</span>
        </Link>
        <nav className={styles.navigation} aria-label="Primary navigation">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </div>
    </header>
  );
}

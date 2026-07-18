import Link from "next/link";
import styles from "./(legal)/legal.module.css";

export default function NotFound() {
  return (
    <section className={styles.legal}>
      <h1>Page not found</h1>
      <p>The address does not match a Tapal page.</p>
      <p>
        <Link href="/">Return to Tapal</Link>
      </p>
    </section>
  );
}

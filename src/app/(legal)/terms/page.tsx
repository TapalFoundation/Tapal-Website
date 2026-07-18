import type { Metadata } from "next";
import styles from "../legal.module.css";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <article className={styles.legal}>
      <h1>Terms</h1>
      <p>Tapal&apos;s hosted services are not yet available to the public.</p>
      <h2>Policy status</h2>
      <p>
        Final service terms, regional notices, and support commitments will be published before
        general availability.
      </p>
    </article>
  );
}

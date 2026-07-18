import type { Metadata } from "next";
import styles from "../legal.module.css";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className={styles.legal}>
      <h1>Privacy</h1>
      <p>
        Tapal is designed around local processing, explicit permissions, and clear control over
        communication data.
      </p>
      <h2>Policy status</h2>
      <p>
        The complete production privacy policy will be published here before any hosted Tapal
        service accepts user data.
      </p>
    </article>
  );
}

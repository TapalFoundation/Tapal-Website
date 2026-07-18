import Image from "next/image";
import styles from "./home.module.css";

export default function HomePage() {
  return (
    <>
      <section className={styles.intro}>
        <div className={styles.introInner}>
          <Image
            className={styles.mark}
            src="/tapal-bird-logo.svg"
            alt="Tapal"
            width={88}
            height={88}
            priority
          />
          <p className={styles.kicker}>Communication, made calm</p>
          <h1>Tapal</h1>
          <p className={styles.summary}>
            One focused place for the conversations, decisions, and follow-through that matter.
          </p>
        </div>
      </section>
      <section className={styles.foundation} aria-labelledby="foundation-title">
        <div className={styles.foundationInner}>
          <div>
            <p className={styles.sectionLabel}>Foundation</p>
            <h2 id="foundation-title">Private by default. Built for attention.</h2>
          </div>
          <p>
            Tapal is being assembled as a native, local-first communication workspace with clear
            boundaries between the open application and its private web services.
          </p>
        </div>
      </section>
    </>
  );
}

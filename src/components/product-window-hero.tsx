import Image from "next/image";
import styles from "@/app/(marketing)/home.module.css";

const WORKSPACES = [
  { name: "Inbox", count: "4", active: true },
  { name: "Daily Brief", count: "2", active: false },
  { name: "Calendar", count: "1", active: false },
  { name: "Contacts", count: "", active: false },
  { name: "Files", count: "3", active: false },
];

const SAMPLE_THREADS = [
  {
    sender: "Birch Community",
    subject: "Workshop agenda — Thursday local notes",
    time: "09:40",
    selected: true,
  },
  {
    sender: "Rowan",
    subject: "Release packaging checklist follow-up",
    time: "Yesterday",
    selected: false,
  },
  {
    sender: "Local Archive",
    subject: "Quarterly encrypted transfer bundle summary",
    time: "Mon",
    selected: false,
  },
];

export function ProductWindowHero() {
  return (
    <div
      className={styles.windowFrame}
      role="region"
      aria-label="Illustrative Tapal desktop mail window preview"
    >
      <div className={styles.windowTitleBar}>
        <div className={styles.windowDots} aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className={styles.windowTitleText}>Tapal · Local Workspace (Preview)</span>
        <span className={styles.windowStatusPill}>Offline ready</span>
      </div>

      <div className={styles.windowBody}>
        <aside className={styles.windowSidebar} aria-label="Sample sections">
          {WORKSPACES.map((item) => (
            <div
              key={item.name}
              className={
                item.active
                  ? `${styles.sidebarItem} ${styles.sidebarItemActive}`
                  : styles.sidebarItem
              }
            >
              <span>{item.name}</span>
              {item.count ? <span className={styles.sidebarCount}>{item.count}</span> : null}
            </div>
          ))}
        </aside>

        <section className={styles.windowList} aria-label="Sample local threads">
          {SAMPLE_THREADS.map((thread) => (
            <div
              key={thread.subject}
              className={
                thread.selected
                  ? `${styles.threadItem} ${styles.threadItemSelected}`
                  : styles.threadItem
              }
            >
              <div className={styles.threadHeader}>
                <span className={styles.threadSender}>{thread.sender}</span>
                <span className={styles.threadTime}>{thread.time}</span>
              </div>
              <p className={styles.threadSubject}>{thread.subject}</p>
            </div>
          ))}
        </section>

        <div className={styles.windowReader}>
          <div className={styles.briefMetricCard}>
            <span className={styles.briefMetricLabel}>Daily Brief</span>
            <strong className={styles.briefMetricValue}>
              2 local follow-ups ready · External routes &amp; AI disabled by default
            </strong>
          </div>

          <div className={styles.readerHeader}>
            <div>
              <p className={styles.readerKicker}>Sample local message</p>
              <p className={styles.readerTitle}>Workshop agenda — Thursday local notes</p>
            </div>
          </div>

          <p className={styles.readerBody}>
            Tapal stores mail locally first, protects unsaved compose drafts on close, and keeps
            every external connector, link check, and optional text assistant explicitly opt-in.
          </p>

          <div className={styles.birdDock}>
            <Image src="/tapal-bird-logo.svg" alt="" width={24} height={25} />
            <div className={styles.birdDockCopy}>
              <span className={styles.birdDockTitle}>Tapal Companion</span>
              <span className={styles.birdDockState}>Idle · On-device</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

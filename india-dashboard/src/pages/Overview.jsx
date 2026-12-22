import styles from "./pages.module.css";

export default function Overview() {
  return (
    <section aria-label="Overview">
      <p className={styles.intro}>Your sales performance at a glance.</p>
      <div className={styles.grid}>
        <div className={styles.placeholder}>Summary metrics coming in Stage 2</div>
        <div className={styles.placeholder}>Recent sales coming in Stage 2</div>
      </div>
    </section>
  );
}
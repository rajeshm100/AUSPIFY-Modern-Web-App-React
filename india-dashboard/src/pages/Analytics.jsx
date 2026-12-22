import styles from "./pages.module.css";

export default function Analytics() {
  return (
    <section aria-label="Analytics">
      <p className={styles.intro}>Explore sales trends and categories.</p>
      <div className={styles.grid}>
        <div className={styles.placeholder}>Revenue trend coming in Stage 3</div>
        <div className={styles.placeholder}>Category chart coming in Stage 3</div>
      </div>
    </section>
  );
}
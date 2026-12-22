import styles from "./pages.module.css";

export default function Reports() {
  return (
    <section aria-label="Reports">
      <p className={styles.intro}>Review your sales records.</p>
      <div className={styles.placeholder}>Sales table coming in Stage 2</div>
    </section>
  );
}
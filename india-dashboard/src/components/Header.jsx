import styles from "./Header.module.css";

const titles = {
  overview: "Overview",
  analytics: "Analytics",
  reports: "Reports",
};

export default function Header({ activePage }) {
  return (
    <header className={styles.header}>
      <div>
        <p className={styles.label}>Sales dashboard</p>
        <h1>{titles[activePage]}</h1>
      </div>
      <span className={styles.region}>India · INR</span>
    </header>
  );
}
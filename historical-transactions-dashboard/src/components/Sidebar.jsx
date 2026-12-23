import styles from "./Sidebar.module.css";

const links = [
  { id: "overview", label: "Overview" },
  { id: "analytics", label: "Analytics" },
  { id: "reports", label: "Reports" },
];

export default function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>Historical Transactions Dashboard</div>

      <nav className={styles.nav} aria-label="Dashboard navigation">
        {links.map((link) => (
          <button
            key={link.id}
            type="button"
            className={activePage === link.id ? styles.active : styles.link}
            aria-current={activePage === link.id ? "page" : undefined}
            onClick={() => onNavigate(link.id)}
          >
            {link.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}

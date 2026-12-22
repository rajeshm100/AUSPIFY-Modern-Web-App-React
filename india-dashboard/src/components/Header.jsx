 import styles from "./Header.module.css";
import stage2 from "../styles/Stage2.module.css";

const titles = {
  overview: "Overview",
  analytics: "Analytics",
  reports: "Reports",
};

export default function Header({
  activePage,
  filters,
  onFilterChange,
  onRefresh,
  loading,
}) {
  return (
    <header className={styles.header}>
      <div>
        <p className={styles.label}>Sales dashboard</p>
        <h1>{titles[activePage]}</h1>
      </div>

      <span className={styles.region}>India · INR</span>

      <div className={stage2.filters} aria-label="Dashboard filters">
        <label>
          Period
          <select
            value={filters.period}
            onChange={(event) => onFilterChange("period", event.target.value)}
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="all">All time</option>
          </select>
        </label>

        <label>
          Category
          <select
            value={filters.category}
            onChange={(event) =>
              onFilterChange("category", event.target.value)
            }
          >
            <option value="all">All categories</option>
            <option value="Software">Software</option>
            <option value="Services">Services</option>
            <option value="Hardware">Hardware</option>
          </select>
        </label>

        <label>
          Search sales
          <input
            type="search"
            value={filters.search}
            onChange={(event) => onFilterChange("search", event.target.value)}
            placeholder="Customer or sale ID"
          />
        </label>

        <button type="button" onClick={onRefresh} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>
    </header>
  );
}
 // src/components/Header.jsx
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
  topStockCodes,
  onFilterChange,
  onRefresh,
  loading,
}) {
  return (
    <header className={styles.header}>
      <div>
        <p className={styles.label}>Historical transactions dashboard</p>
        <h1>{titles[activePage]}</h1>
      </div>

      <span className={styles.region}>GBP · Historical data</span>

      <div className={stage2.filters} aria-label="Dashboard filters">
        <label>
          Period
          <select
            value={filters.period}
            onChange={(event) => onFilterChange("period", event.target.value)}
          >
            <option value="7d">Latest 7 calendar days</option>
            <option value="30d">Latest date and prior 30 days</option>
            <option value="90d">Latest date and prior 90 days</option>
            <option value="all">All time</option>
          </select>
        </label>

        <label>
          Stock code
          <select
            value={filters.stockCode}
            onChange={(event) =>
              onFilterChange("stockCode", event.target.value)
            }
            disabled={loading}
          >
            <option value="">All stock codes</option>
            {topStockCodes.map(({ code }) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </label>

        <label>
          Search transactions
          <input
            type="search"
            value={filters.search}
            onChange={(event) => onFilterChange("search", event.target.value)}
            placeholder="Customer, invoice or product"
          />
        </label>

        <button type="button" onClick={onRefresh} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>
    </header>
  );
} 
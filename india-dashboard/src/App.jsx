 import { useEffect, useMemo, useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import DashboardState from "./components/DashboardState";
import useDashboardData from "./hooks/useDashboardData";
import Overview from "./pages/Overview";
import Analytics from "./pages/Analytics";
import Reports from "./pages/Reports";
import styles from "./App.module.css";

const pages = {
  overview: Overview,
  analytics: Analytics,
  reports: Reports,
};

export default function App() {
  const [activePage, setActivePage] = useState("overview");
  const [filters, setFilters] = useState({
    period: "30d",
    stockCode: "",
    search: "",
  });
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 300);

    return () => clearTimeout(timer);
  }, [filters.search]);

  // Fetch using the other filters, before applying the stock-code selection.
  // Category remains "all" internally for compatibility with the service.
  const { records, loading, error, refresh } = useDashboardData({
    period: filters.period,
    category: "all",
    search: debouncedSearch,
  });

  const topStockCodes = useMemo(() => {
    const totals = new Map();

    for (const record of records) {
      if (!record.stockCode || !Number.isFinite(record.amount)) continue;

      totals.set(
        record.stockCode,
        (totals.get(record.stockCode) ?? 0) + record.amount,
      );
    }

    return [...totals]
      .map(([code, value]) => ({ code, value }))
      .sort(
        (a, b) =>
          Math.abs(b.value) - Math.abs(a.value) ||
          a.code.localeCompare(b.code),
      )
      .slice(0, 10);
  }, [records]);

  const selectionAvailable = topStockCodes.some(
    ({ code }) => code === filters.stockCode,
  );

  // Don't reset from stale results while a request is loading or has failed.
  useEffect(() => {
    if (!loading && !error && filters.stockCode && !selectionAvailable) {
      setFilters((current) => ({ ...current, stockCode: "" }));
    }
  }, [loading, error, filters.stockCode, selectionAvailable]);

  const filteredRecords = useMemo(() => {
    if (!filters.stockCode || (!loading && !error && !selectionAvailable)) {
      return records;
    }

    return records.filter((record) => record.stockCode === filters.stockCode);
  }, [records, filters.stockCode, loading, error, selectionAvailable]);

  const Page = pages[activePage];

  function updateFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
  }

  return (
    <div className={styles.layout}>
      <Sidebar activePage={activePage} onNavigate={setActivePage} />

      <div className={styles.content}>
        <Header
          activePage={activePage}
          filters={filters}
          topStockCodes={topStockCodes}
          onFilterChange={updateFilter}
          onRefresh={refresh}
          loading={loading}
        />

        <main className={styles.main} id="main-content">
          <DashboardState
            loading={loading}
            error={error}
            isEmpty={filteredRecords.length === 0}
            onRetry={refresh}
          >
            <Page records={filteredRecords} />
          </DashboardState>
        </main>
      </div>
    </div>
  );
}
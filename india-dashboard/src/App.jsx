 import { useState } from "react";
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
    category: "all",
    search: "",
  });

  const { records, loading, error, refresh } = useDashboardData(filters);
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
          onFilterChange={updateFilter}
          onRefresh={refresh}
          loading={loading}
        />

        <main className={styles.main} id="main-content">
          <DashboardState
            loading={loading}
            error={error}
            isEmpty={records.length === 0}
            onRetry={refresh}
          >
            <Page records={records} />
          </DashboardState>
        </main>
      </div>
    </div>
  );
}
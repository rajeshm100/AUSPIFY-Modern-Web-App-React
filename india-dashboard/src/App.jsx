import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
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
  const Page = pages[activePage];

  return (
    <div className={styles.layout}>
      <Sidebar activePage={activePage} onNavigate={setActivePage} />

      <div className={styles.content}>
        <Header activePage={activePage} />

        <main className={styles.main} id="main-content">
          <Page />
        </main>
      </div>
    </div>
  );
}
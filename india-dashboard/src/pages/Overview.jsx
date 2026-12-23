 // src/pages/Overview.jsx
import Card from "../components/Card";
import SalesTable from "../components/SalesTable";
import StatTile from "../components/StatTile";
import { formatMoney } from "../utils/format";
import styles from "../styles/Stage2.module.css";

export default function Overview({ records }) {
  const netValue = records.reduce((total, record) => total + record.amount, 0);
  const invoiceCount = new Set(records.map((record) => record.invoiceNo)).size;
  const averageLineValue = records.length ? netValue / records.length : 0;
  const recent = [...records]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <div className={styles.page}>
      <div className={styles.grid}>
        <StatTile label="Net transaction value" value={formatMoney(netValue)} />
        <StatTile label="Distinct invoices" value={invoiceCount} />
        <StatTile
          label="Average line value"
          value={formatMoney(averageLineValue)}
        />
        <StatTile label="Matching lines" value={records.length} />
      </div>

      <Card title="Recent transaction lines">
        <SalesTable
          records={recent}
          label="Five most recent transaction lines"
        />
      </Card>
    </div>
  );
} 
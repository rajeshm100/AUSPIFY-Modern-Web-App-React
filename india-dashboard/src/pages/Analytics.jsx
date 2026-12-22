 // src/pages/Analytics.jsx
import Card from "../components/Card";
import StatTile from "../components/StatTile";
import { formatMoney } from "../utils/format";
import styles from "../styles/Stage2.module.css";

export default function Analytics({ records }) {
  const netValue = records.reduce((total, record) => total + record.amount, 0);
  const invoiceCount = new Set(records.map((record) => record.invoiceNo)).size;

  return (
    <div className={styles.page}>
      <div className={styles.grid}>
        <StatTile label="Net transaction value" value={formatMoney(netValue)} />
        <StatTile label="Distinct invoices" value={invoiceCount} />
        <StatTile label="Matching lines" value={records.length} />
      </div>

      <div className={styles.grid}>
        <Card title="Transaction value trend">
          <p>Chart coming in Stage 3.</p>
        </Card>
        <Card title="Product analysis">
          <p>Chart coming in Stage 3.</p>
        </Card>
      </div>
    </div>
  );
}
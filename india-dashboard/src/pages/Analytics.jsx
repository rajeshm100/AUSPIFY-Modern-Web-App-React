 import Card from "../components/Card";
import StatTile from "../components/StatTile";
import { formatMoney } from "../utils/format";
import styles from "../styles/Stage2.module.css";

export default function Analytics({ records }) {
  const completed = records.filter((record) => record.status === "Completed");
  const revenue = completed.reduce((total, record) => total + record.amount, 0);

  return (
    <div className={styles.page}>
      <div className={styles.grid}>
        <StatTile label="Completed revenue" value={formatMoney(revenue)} />
        <StatTile label="Completed sales" value={completed.length} />
        <StatTile label="Matching records" value={records.length} />
      </div>

      <div className={styles.grid}>
        <Card title="Revenue trend">
          <p>Chart coming in Stage 3.</p>
        </Card>
        <Card title="Category chart">
          <p>Chart coming in Stage 3.</p>
        </Card>
      </div>
    </div>
  );
}
 import Card from "../components/Card";
import SalesTable from "../components/SalesTable";
import StatTile from "../components/StatTile";
import { formatMoney } from "../utils/format";
import styles from "../styles/Stage2.module.css";

export default function Overview({ records }) {
  const completed = records.filter((record) => record.status === "Completed");
  const revenue = completed.reduce((total, record) => total + record.amount, 0);
  const average = completed.length ? revenue / completed.length : 0;
  const recent = [...records]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <div className={styles.page}>
      <div className={styles.grid}>
        <StatTile label="Completed revenue" value={formatMoney(revenue)} />
        <StatTile label="Completed sales" value={completed.length} />
        <StatTile label="Average completed sale" value={formatMoney(average)} />
        <StatTile label="Matching records" value={records.length} />
      </div>

      <Card title="Recent sales">
        <SalesTable records={recent} />
      </Card>
    </div>
  );
}
import Card from "./Card";
import styles from "./DashboardComponents.module.css";

export default function StatTile({ label, value }) {
  return (
    <Card>
      <p className={styles.statLabel}>{label}</p>
      <p className={styles.statValue}>{value}</p>
    </Card>
  );
}
import { formatDate, formatMoney } from "../utils/format";
import styles from "./DashboardComponents.module.css";

export default function SalesTable({
  records,
  label = "Sales matching the current filters",
}) {
  if (records.length === 0) {
    return <p>No sales match the current filters.</p>;
  }

  return (
    <div
      className={styles.tableWrapper}
      role="region"
      aria-label={label}
      tabIndex={0}
    >
      <table className={styles.table}>
        <caption className={styles.visuallyHidden}>{label}</caption>
        <thead>
          <tr>
            <th scope="col">Sale ID</th>
            <th scope="col">Date</th>
            <th scope="col">Customer</th>
            <th scope="col">Stock code</th>
            <th scope="col">Description</th>
            <th scope="col">Status</th>
            <th scope="col">Amount</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record.id}>
              <td>{record.id}</td>
              <td>{formatDate(record.date)}</td>
              <td>{record.customer}</td>
              <td>{record.stockCode ?? "—"}</td>
              <td>{record.description?.trim() || "—"}</td>
              <td>{record.status}</td>
              <td>{formatMoney(record.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

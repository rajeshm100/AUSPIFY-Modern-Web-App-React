import { formatDate, formatMoney } from "../utils/format";
import styles from "./DashboardComponents.module.css";

export default function SalesTable({ records }) {
  if (records.length === 0) {
    return <p>No sales match the current filters.</p>;
  }

  return (
    <div
  className={styles.tableWrapper}
  role="region"
  aria-label="Sales matching the current filters"
  tabIndex={0}
>
      <table className={styles.table}>
        <caption className={styles.visuallyHidden}>
          Sales matching the current filters
        </caption>
        <thead>
          <tr>
            <th scope="col">Sale ID</th>
            <th scope="col">Date</th>
            <th scope="col">Customer</th>
            <th scope="col">Category</th>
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
              <td>{record.category}</td>
              <td>{record.status}</td>
              <td>{formatMoney(record.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
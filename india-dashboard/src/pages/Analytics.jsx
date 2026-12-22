 // src/pages/Analytics.jsx
import { useMemo } from "react";
import Card from "../components/Card";
import StatTile from "../components/StatTile";
import { formatMoney } from "../utils/format";
import styles from "../styles/Stage2.module.css";

function aggregate(records, field) {
  const totals = new Map();

  for (const record of records) {
    if (!Number.isFinite(record.amount)) continue;

    const key = record[field] || "Unknown";
    totals.set(key, (totals.get(key) || 0) + record.amount);
  }

  return [...totals].map(([label, value]) => ({ label, value }));
}

function ValueChart({ rows, emptyMessage }) {
  if (rows.length === 0) return <p>{emptyMessage}</p>;

  const max = Math.max(...rows.map((row) => Math.abs(row.value)), 1);

  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
      {rows.map(({ label, value }) => {
        const width = `${(Math.abs(value) / max) * 100}%`;

        return (
          <li key={label} style={{ marginBlock: "0.75rem" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "1rem",
                flexWrap: "wrap",
                overflowWrap: "anywhere",
              }}
            >
              <span>{label}</span>
              <span>{formatMoney(value)}</span>
            </div>

            <div
              aria-hidden="true"
              style={{
                display: "flex",
                height: "0.75rem",
                marginTop: "0.25rem",
              }}
            >
              <div
                style={{
                  width: "50%",
                  display: "flex",
                  justifyContent: "flex-end",
                  borderRight: "1px solid currentColor",
                }}
              >
                {value < 0 && (
                  <div style={{ width, backgroundColor: "#b42318" }} />
                )}
              </div>
              <div style={{ width: "50%" }}>
                {value > 0 && (
                  <div style={{ width, height: "100%", backgroundColor: "#175cd3" }} />
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function Analytics({ records }) {
  const { netValue, invoiceCount, trend, products, invalidCount } = useMemo(() => {
    const validRecords = records.filter((record) =>
      Number.isFinite(record.amount),
    );

    return {
      netValue: validRecords.reduce((total, record) => total + record.amount, 0),
      invoiceCount: new Set(records.map((record) => record.invoiceNo)).size,
      trend: aggregate(validRecords, "date").sort((a, b) =>
        a.label.localeCompare(b.label),
      ),
      products: aggregate(validRecords, "stockCode")
        .sort(
          (a, b) =>
            Math.abs(b.value) - Math.abs(a.value) ||
            a.label.localeCompare(b.label),
        )
        .slice(0, 10),
      invalidCount: records.length - validRecords.length,
    };
  }, [records]);

  return (
    <div className={styles.page}>
      <div className={styles.grid}>
        <StatTile label="Net transaction value" value={formatMoney(netValue)} />
        <StatTile label="Distinct invoices" value={invoiceCount} />
        <StatTile label="Matching lines" value={records.length} />
      </div>

      {invalidCount > 0 && (
        <p>
          {invalidCount} matching line(s) with invalid amounts were excluded
          from the net value and charts.
        </p>
      )}

      <div className={styles.grid}>
        <Card title="Transaction value trend">
          <p>Net value by source date. Negative values extend to the left.</p>
          <ValueChart
            rows={trend}
            emptyMessage="No valid transaction values match the current filters."
          />
        </Card>

        <Card title="Product analysis">
          <p>
            Top 10 stock codes by absolute net value. Negative values extend to
            the left.
          </p>
          <ValueChart
            rows={products}
            emptyMessage="No valid product values match the current filters."
          />
        </Card>
      </div>
    </div>
  );
} 
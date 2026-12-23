 import styles from "./DashboardComponents.module.css";

export default function DashboardState({
  loading,
  error,
  isEmpty,
  onRetry,
  children,
}) {
  if (loading) {
    return (
      <p className={styles.state} role="status">
        Loading dashboard data...
      </p>
    );
  }

  if (error) {
    return (
      <div className={styles.state} role="alert">
        <p>Could not load dashboard data.</p>
        <button type="button" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <p className={styles.state} role="status">
        No transactions match the current filters. Try changing your filters.
      </p>
    );
  }

  return children;
} 
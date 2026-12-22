import { useCallback, useEffect, useState } from "react";
import { fetchDashboardData } from "../services/dashboardService";

export default function useDashboardData(filters) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);

  const { period, category, search } = filters;

  const refresh = useCallback(() => {
    setRefreshCount((count) => count + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setLoading(true);
    setError(null);

    fetchDashboardData(
      { period, category, search },
      { signal: controller.signal },
    )
      .then((data) => {
        if (active) {
          setRecords(data.records);
        }
      })
      .catch ( (requestError) => {
        if (active && requestError.name !== "AbortError") {
          setError(requestError);
          setRecords([]);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [period, category, search, refreshCount]);

  return { records, loading, error, refresh };
}
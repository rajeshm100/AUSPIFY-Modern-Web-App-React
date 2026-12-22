 import { useCallback, useEffect, useState } from "react";
import { fetchDashboardData } from "../services/dashboardService";

export default function useDashboardData(filters) {
  const { period, category, search } = filters;

  const [request, setRequest] = useState(() => ({
    period,
    category,
    search,
    version: 0,
  }));
  const [result, setResult] = useState(null);

  // React immediately retries this render with the updated request.
  if (
    request.period !== period ||
    request.category !== category ||
    request.search !== search
  ) {
    setRequest({
      period,
      category,
      search,
      version: request.version + 1,
    });
  }

  const refresh = useCallback(() => {
    setRequest((current) => ({
      ...current,
      version: current.version + 1,
    }));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetchDashboardData(
      {
        period: request.period,
        category: request.category,
        search: request.search,
      },
      { signal: controller.signal },
    )
      .then((data) => {
        if (active) {
          setResult({
            version: request.version,
            records: data.records,
            error: null,
          });
        }
      })
      .catch((error) => {
        if (active && error.name !== "AbortError") {
          setResult({
            version: request.version,
            records: [],
            error,
          });
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [request]);

  const isCurrent = result?.version === request.version;

  return {
    records: result?.records ?? [],
    loading: !isCurrent,
    error: isCurrent ? result.error : null,
    refresh,
  };
}
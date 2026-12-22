// @vitest-environment jsdom

import { afterEach, expect, it, vi } from "vitest";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { fetchDashboardData } from "../services/dashboardService";
import useDashboardData from "./useDashboardData";

vi.mock("../services/dashboardService", () => ({
  fetchDashboardData: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

function deferred() {
  let resolve;
  const promise = new Promise((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

it("stays loading when filters change back until the new request finishes", async () => {
  const first = deferred();
  const second = deferred();
  const third = deferred();

  vi.mocked(fetchDashboardData)
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(second.promise)
    .mockReturnValueOnce(third.promise);

  const initialFilters = { period: "30d", category: "all", search: "" };
  const { result, rerender } = renderHook(
    ({ filters }) => useDashboardData(filters),
    { initialProps: { filters: initialFilters } },
  );

  await act(async () => {
    first.resolve({ records: [{ id: "original" }] });
  });
  expect(result.current.loading).toBe(false);

  rerender({ filters: { ...initialFilters, search: "other" } });
  await waitFor(() => expect(fetchDashboardData).toHaveBeenCalledTimes(2));

  rerender({ filters: initialFilters });
  await waitFor(() => expect(fetchDashboardData).toHaveBeenCalledTimes(3));
  expect(result.current.loading).toBe(true);

  // A late response from the superseded request must not update the hook.
  await act(async () => {
    second.resolve({ records: [{ id: "stale" }] });
  });
  expect(result.current.loading).toBe(true);

  await act(async () => {
    third.resolve({ records: [{ id: "current" }] });
  });
  expect(result.current.loading).toBe(false);
  expect(result.current.records).toEqual([{ id: "current" }]);
});
 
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

it("does not fetch again when filter values are unchanged", async () => {
  vi.mocked(fetchDashboardData).mockResolvedValue({ records: [] });

  const filters = { period: "30d", category: "all", search: "" };
  const { rerender } = renderHook(
    ({ filters: currentFilters }) => useDashboardData(currentFilters),
    { initialProps: { filters } },
  );

  await waitFor(() => expect(fetchDashboardData).toHaveBeenCalledTimes(1));

  rerender({ filters: { ...filters } });

  expect(fetchDashboardData).toHaveBeenCalledTimes(1);
});

it("aborts the previous request when filters change", async () => {
  const first = deferred();
  const second = deferred();

  vi.mocked(fetchDashboardData)
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(second.promise);

  const filters = { period: "30d", category: "all", search: "" };
  const { rerender } = renderHook(
    ({ filters: currentFilters }) => useDashboardData(currentFilters),
    { initialProps: { filters } },
  );

  await waitFor(() => expect(fetchDashboardData).toHaveBeenCalledTimes(1));

  const firstSignal = vi.mocked(fetchDashboardData).mock.calls[0][1].signal;
  expect(firstSignal.aborted).toBe(false);

  rerender({ filters: { ...filters, search: "other" } });

  await waitFor(() => expect(fetchDashboardData).toHaveBeenCalledTimes(2));
  expect(firstSignal.aborted).toBe(true);
});

it("ignores a stale rejection after a newer request succeeds", async () => {
  let rejectFirst;
  const first = new Promise((_, reject) => {
    rejectFirst = reject;
  });
  const second = deferred();

  vi.mocked(fetchDashboardData)
    .mockReturnValueOnce(first)
    .mockReturnValueOnce(second.promise);

  const filters = { period: "30d", category: "all", search: "" };
  const { result, rerender } = renderHook(
    ({ filters: currentFilters }) => useDashboardData(currentFilters),
    { initialProps: { filters } },
  );

  await waitFor(() => expect(fetchDashboardData).toHaveBeenCalledTimes(1));

  rerender({ filters: { ...filters, search: "other" } });
  await waitFor(() => expect(fetchDashboardData).toHaveBeenCalledTimes(2));

  await act(async () => {
    second.resolve({ records: [{ id: "current" }] });
  });

  await act(async () => {
    rejectFirst(new Error("Stale request failed"));
  });

  expect(result.current.loading).toBe(false);
  expect(result.current.error).toBeNull();
  expect(result.current.records).toEqual([{ id: "current" }]);
});

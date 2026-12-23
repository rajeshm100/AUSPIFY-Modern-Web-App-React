// @vitest-environment jsdom

import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import DashboardState from "../components/DashboardState";
import { fetchDashboardData } from "../services/dashboardService";
import useDashboardData from "./useDashboardData";

vi.mock("../services/dashboardService", () => ({
  fetchDashboardData: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

function TestDashboard() {
  const { records, loading, error, refresh } = useDashboardData({
    period: "all",
    category: "all",
    search: "",
  });

  return (
    <DashboardState
      loading={loading}
      error={error}
      isEmpty={records.length === 0}
      onRetry={refresh}
    >
      <p>{records.length} record loaded</p>
    </DashboardState>
  );
}

it("shows an error and loads data after retry", async () => {
  vi.mocked(fetchDashboardData)
    .mockRejectedValueOnce(new Error("Simulated failure"))
    .mockResolvedValueOnce({ records: [{ id: "sale-001" }] });

  render(<TestDashboard />);

  expect(await screen.findByRole("alert")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(await screen.findByText("1 record loaded")).toBeTruthy();
  expect(fetchDashboardData).toHaveBeenCalledTimes(2);
}); 
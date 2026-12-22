// @vitest-environment jsdom

import { afterEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import App from "./App";
import { fetchDashboardData } from "./services/dashboardService";

vi.mock("./services/dashboardService", () => ({
  fetchDashboardData: vi.fn(),
}));

// Keep page output predictable while testing App's record wiring.
vi.mock("./pages/Overview", () => ({
  default: ({ records }) => (
    <p>Overview records: {records.map((record) => record.id).join(", ")}</p>
  ),
}));

vi.mock("./pages/Analytics", () => ({
  default: ({ records }) => (
    <p>Analytics records: {records.map((record) => record.id).join(", ")}</p>
  ),
}));

vi.mock("./pages/Reports", () => ({
  default: ({ records }) => (
    <p>Reports records: {records.map((record) => record.id).join(", ")}</p>
  ),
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

it("preserves shared filters and passes filtered records across pages", async () => {
  vi.mocked(fetchDashboardData).mockImplementation(async (filters) => ({
    records:
      filters.period === "90d" &&
      filters.category === "Software" &&
      filters.search === "sale-001"
        ? [{ id: "sale-001" }]
        : [{ id: "unfiltered" }],
  }));

  render(<App />);

  expect(await screen.findByText("Overview records: unfiltered")).toBeTruthy();

  fireEvent.change(screen.getByLabelText("Period"), {
    target: { value: "90d" },
  });
  fireEvent.change(screen.getByLabelText("Category"), {
    target: { value: "Software" },
  });
  fireEvent.change(screen.getByLabelText("Search sales"), {
    target: { value: "sale-001" },
  });

  expect(await screen.findByText("Overview records: sale-001")).toBeTruthy();
  expect(fetchDashboardData).toHaveBeenLastCalledWith(
    { period: "90d", category: "Software", search: "sale-001" },
    expect.objectContaining({ signal: expect.anything() }),
  );

  const navigation = screen.getByRole("navigation", {
    name: "Dashboard navigation",
  });

  fireEvent.click(within(navigation).getByRole("button", { name: "Analytics" }));

  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Analytics");
  expect(screen.getByText("Analytics records: sale-001")).toBeTruthy();
  expect(screen.getByLabelText("Period").value).toBe("90d");
  expect(screen.getByLabelText("Category").value).toBe("Software");
  expect(screen.getByLabelText("Search sales").value).toBe("sale-001");

  fireEvent.click(within(navigation).getByRole("button", { name: "Reports" }));

  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Reports");
  expect(screen.getByText("Reports records: sale-001")).toBeTruthy();
  expect(
    within(navigation).getByRole("button", { name: "Reports" })
      .getAttribute("aria-current"),
  ).toBe("page");
});

it("refreshes with current filters and disables refresh while loading", async () => {
  const pending = deferred();

  vi.mocked(fetchDashboardData)
    .mockResolvedValueOnce({ records: [{ id: "before" }] })
    .mockReturnValueOnce(pending.promise);

  render(<App />);

  expect(await screen.findByText("Overview records: before")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Refresh" }));

  expect(screen.getByRole("button", { name: "Refreshing..." }).disabled).toBe(
    true,
  );
  expect(screen.getByRole("status").textContent).toContain(
    "Loading dashboard data",
  );

  await waitFor(() => expect(fetchDashboardData).toHaveBeenCalledTimes(2));
  expect(fetchDashboardData).toHaveBeenLastCalledWith(
    { period: "30d", category: "all", search: "" },
    expect.objectContaining({ signal: expect.anything() }),
  );

  await act(async () => {
    pending.resolve({ records: [{ id: "after" }] });
  });

  expect(await screen.findByText("Overview records: after")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Refresh" }).disabled).toBe(false);
});
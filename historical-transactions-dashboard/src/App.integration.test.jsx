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
  vi.useRealTimers();
  vi.resetAllMocks();
});

function deferred() {
  let resolve;
  const promise = new Promise((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

it("shares the selected stock code across pages and resets it when unavailable", async () => {
  vi.mocked(fetchDashboardData).mockImplementation(async (filters) => ({
    records:
      filters.period === "2010-12-02"
        ? [{ id: "other", stockCode: "PLATE", amount: 20 }]
        : [
            { id: "sale-001", stockCode: "MUG", amount: 100 },
            { id: "sale-002", stockCode: "PLATE", amount: -50 },
          ],
  }));

  render(<App />);

  expect(
    await screen.findByText("Overview records: sale-001, sale-002"),
  ).toBeTruthy();

  fireEvent.change(screen.getByLabelText("Stock code"), {
    target: { value: "MUG" },
  });

  expect(screen.getByText("Overview records: sale-001")).toBeTruthy();

  const navigation = screen.getByRole("navigation", {
    name: "Dashboard navigation",
  });

  fireEvent.click(
    within(navigation).getByRole("button", { name: "Analytics" }),
  );
  expect(screen.getByText("Analytics records: sale-001")).toBeTruthy();
  expect(screen.getByLabelText("Stock code").value).toBe("MUG");

  fireEvent.click(within(navigation).getByRole("button", { name: "Reports" }));
  expect(screen.getByText("Reports records: sale-001")).toBeTruthy();
  expect(screen.getByLabelText("Stock code").value).toBe("MUG");

  fireEvent.change(screen.getByLabelText("Date"), {
    target: { value: "2010-12-02" },
  });

  expect(await screen.findByText("Reports records: other")).toBeTruthy();
  await waitFor(() =>
    expect(screen.getByLabelText("Stock code").value).toBe(""),
  );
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
    { period: "all", category: "all", search: "" },
    expect.objectContaining({ signal: expect.anything() }),
  );

  await act(async () => {
    pending.resolve({ records: [{ id: "after" }] });
  });

  expect(await screen.findByText("Overview records: after")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Refresh" }).disabled).toBe(false);
});

it("debounces search and fetches only the final value", async () => {
  vi.mocked(fetchDashboardData).mockResolvedValue({
    records: [{ id: "initial" }],
  });

  render(<App />);
  await screen.findByText("Overview records: initial");

  vi.useFakeTimers();
  vi.mocked(fetchDashboardData).mockClear();

  const search = screen.getByLabelText("Search transactions");

  fireEvent.change(search, { target: { value: "sale" } });
  expect(search.value).toBe("sale");

  await act(async () => {
    await vi.advanceTimersByTimeAsync(200);
  });
  expect(fetchDashboardData).not.toHaveBeenCalled();

  fireEvent.change(search, { target: { value: "sale-001" } });
  expect(search.value).toBe("sale-001");

  await act(async () => {
    await vi.advanceTimersByTimeAsync(299);
  });
  expect(fetchDashboardData).not.toHaveBeenCalled();

  await act(async () => {
    await vi.advanceTimersByTimeAsync(1);
  });

  expect(fetchDashboardData).toHaveBeenCalledTimes(1);
  expect(fetchDashboardData).toHaveBeenLastCalledWith(
    { period: "all", category: "all", search: "sale-001" },
    expect.objectContaining({ signal: expect.anything() }),
  );
});

it("ranks the top 10 stock codes by absolute net value", async () => {
  const productRecords = Array.from({ length: 10 }, (_, index) => ({
    id: `product-${index + 1}`,
    stockCode: `P${index + 1}`,
    amount: (index + 1) * 10,
  }));

  vi.mocked(fetchDashboardData).mockResolvedValue({
    records: [
      ...productRecords,
      { id: "negative", stockCode: "NEG", amount: -120 },
      { id: "mug-sale", stockCode: "MUG", amount: 100 },
      { id: "mug-return", stockCode: "MUG", amount: -95 },
    ],
  });

  render(<App />);

  const stockCode = await screen.findByLabelText("Stock code");

  await waitFor(() => {
    expect(within(stockCode).getAllByRole("option")).toHaveLength(11);
  });

  expect(
    within(stockCode)
      .getAllByRole("option")
      .map((option) => option.value),
  ).toEqual(["", "NEG", "P10", "P9", "P8", "P7", "P6", "P5", "P4", "P3", "P2"]);

  // MUG nets to 5 after the return, so it falls outside the top 10.
  expect(within(stockCode).queryByRole("option", { name: "MUG" })).toBeNull();

  fireEvent.change(stockCode, { target: { value: "NEG" } });
  expect(screen.getByText("Overview records: negative")).toBeTruthy();
});

it("filters records by date and restores both dates", async () => {
  const records = [
    { id: "first", date: "2010-12-01", stockCode: "A", amount: 10 },
    { id: "second", date: "2010-12-02", stockCode: "B", amount: 20 },
  ];

  vi.mocked(fetchDashboardData).mockImplementation(async ({ period }) => ({
    records:
      period === "all"
        ? records
        : records.filter((record) => record.date === period),
  }));

  render(<App />);

  expect(
    await screen.findByText("Overview records: first, second"),
  ).toBeTruthy();

  const date = screen.getByLabelText("Date");
  expect(date.value).toBe("all");
  expect(
    within(date)
      .getAllByRole("option")
      .map((option) => option.value),
  ).toEqual(["all", "2010-12-01", "2010-12-02"]);

  fireEvent.change(date, { target: { value: "2010-12-01" } });
  expect(await screen.findByText("Overview records: first")).toBeTruthy();

  fireEvent.change(date, { target: { value: "2010-12-02" } });
  expect(await screen.findByText("Overview records: second")).toBeTruthy();

  fireEvent.change(date, { target: { value: "all" } });
  expect(
    await screen.findByText("Overview records: first, second"),
  ).toBeTruthy();
});

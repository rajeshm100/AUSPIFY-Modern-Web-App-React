// src/App.dateTrend.integration.test.jsx
// @vitest-environment jsdom

import { afterEach, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import App from "./App";
import { formatMoney } from "./utils/format";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("updates the real trend chart when the date filter changes", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        {
          invoiceNo: "100",
          invoiceDate: "2010-12-01T09:00:00",
          stockCode: "A",
          description: "First product",
          quantity: 2,
          unitPrice: 5,
        },
        {
          invoiceNo: "101",
          invoiceDate: "2010-12-02T10:00:00",
          stockCode: "B",
          description: "Second product",
          quantity: 1,
          unitPrice: 20,
        },
      ],
    }),
  );

  render(<App />);

  const navigation = screen.getByRole("navigation", {
    name: "Dashboard navigation",
  });
  fireEvent.click(
    within(navigation).getByRole("button", { name: "Analytics" }),
  );

  await screen.findByRole("heading", {
    name: "Transaction value trend",
  });

  const getTrend = () => {
    const heading = screen.getByRole("heading", {
      name: "Transaction value trend",
    });
    return within(heading.closest("section"));
  };

  const date = screen.getByLabelText("Date");

  expect(date.value).toBe("all");

  await waitFor(() => {
    const trend = getTrend();
    expect(trend.getAllByRole("listitem")).toHaveLength(2);
    expect(trend.getByText("2010-12-01")).toBeTruthy();
    expect(trend.getByText("2010-12-02")).toBeTruthy();
  });

  fireEvent.change(date, { target: { value: "2010-12-01" } });

  await waitFor(() => {
    const trend = getTrend();
    expect(trend.getAllByRole("listitem")).toHaveLength(1);
    const row = trend.getByText("2010-12-01").closest("li");
    expect(within(row).getByText(formatMoney(10))).toBeTruthy();
    expect(trend.queryByText("2010-12-02")).toBeNull();
  });

  fireEvent.change(date, { target: { value: "2010-12-02" } });

  await waitFor(() => {
    const trend = getTrend();
    expect(trend.getAllByRole("listitem")).toHaveLength(1);
    const row = trend.getByText("2010-12-02").closest("li");
    expect(within(row).getByText(formatMoney(20))).toBeTruthy();
    expect(trend.queryByText("2010-12-01")).toBeNull();
  });

  fireEvent.change(date, { target: { value: "all" } });

  await waitFor(() => {
    const trend = getTrend();
    expect(trend.getAllByRole("listitem")).toHaveLength(2);
    expect(trend.getByText("2010-12-01")).toBeTruthy();
    expect(trend.getByText("2010-12-02")).toBeTruthy();
  });
});

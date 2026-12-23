// @vitest-environment jsdom
// src/pages/Analytics.test.jsx
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import Analytics from "./Analytics";

vi.mock("../components/Card", () => ({
  default: ({ title, children }) => (
    <section aria-label={title}>
      <h2>{title}</h2>
      {children}
    </section>
  ),
}));

vi.mock("../components/StatTile", () => ({
  default: ({ label, value }) => (
    <div>
      <span>{label}: </span>
      <span>{value}</span>
    </div>
  ),
}));

// Keep assertions independent of currency and locale configuration.
vi.mock("../utils/format", () => ({
  formatMoney: (value) => `money:${value}`,
}));

afterEach(cleanup);

const record = (overrides = {}) => ({
  invoiceNo: "100",
  date: "2024-01-01",
  stockCode: "A",
  amount: 10,
  ...overrides,
});

describe("Analytics", () => {
  it("aggregates net values by date and stock code, including returns", () => {
    render(
      <Analytics
        records={[
          record({ invoiceNo: "100", amount: 20 }),
          record({ invoiceNo: "100", amount: -5 }),
          record({
            invoiceNo: "101",
            date: "2024-01-02",
            stockCode: "B",
            amount: -30,
          }),
        ]}
      />,
    );

    expect(screen.getByText("money:-15")).toBeTruthy();
    expect(screen.getByText("Distinct invoices:").nextSibling.textContent).toBe(
      "2",
    );
    expect(screen.getByText("Matching lines:").nextSibling.textContent).toBe(
      "3",
    );

    const trend = within(
      screen.getByRole("region", { name: "Transaction value trend" }),
    );
    expect(trend.getByText("2024-01-01")).toBeTruthy();
    expect(trend.getByText("money:15")).toBeTruthy();
    expect(trend.getByText("2024-01-02")).toBeTruthy();
    expect(trend.getByText("money:-30")).toBeTruthy();

    const products = within(
      screen.getByRole("region", { name: "Product analysis" }),
    );
    expect(products.getByText("A")).toBeTruthy();
    expect(products.getByText("money:15")).toBeTruthy();
    expect(products.getByText("B")).toBeTruthy();
    expect(products.getByText("money:-30")).toBeTruthy();
  });

  it("shows empty states when no records match", () => {
    render(<Analytics records={[]} />);

    expect(
      screen.getByText(
        "No valid transaction values match the current filters.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText("No valid product values match the current filters."),
    ).toBeTruthy();
    expect(screen.getByText("Matching lines:").nextSibling.textContent).toBe(
      "0",
    );
  });

  it("updates charts when the filtered records prop changes", () => {
    const { rerender } = render(<Analytics records={[record()]} />);

    rerender(
      <Analytics
        records={[
          record({
            invoiceNo: "200",
            date: "2024-02-01",
            stockCode: "NEW",
            amount: 42,
          }),
        ]}
      />,
    );

    expect(screen.queryByText("2024-01-01")).toBeNull();
    expect(screen.getByText("2024-02-01")).toBeTruthy();
    expect(screen.getByText("NEW")).toBeTruthy();
  });

  it("excludes invalid amounts from totals and charts", () => {
    render(
      <Analytics
        records={[
          record({ amount: 12 }),
          record({ stockCode: "INVALID", amount: NaN }),
        ]}
      />,
    );

    expect(
      screen.getByText(
        "1 matching line(s) with invalid amounts were excluded from the net value and charts.",
      ),
    ).toBeTruthy();
    expect(screen.queryByText("INVALID")).toBeNull();
    expect(screen.getByText("Matching lines:").nextSibling.textContent).toBe(
      "2",
    );
  });

  it("limits products to the 10 largest absolute net values", () => {
    const records = Array.from({ length: 11 }, (_, index) =>
      record({
        stockCode: `SKU-${index}`,
        amount: index === 0 ? -100 : index,
      }),
    );

    render(<Analytics records={records} />);

    const products = within(
      screen.getByRole("region", { name: "Product analysis" }),
    );
    expect(products.getAllByRole("listitem")).toHaveLength(10);
    expect(products.getByText("SKU-0")).toBeTruthy();
    expect(products.queryByText("SKU-1")).toBeNull();
  });

  it("shows one aggregated trend point for a selected date", () => {
    const { rerender } = render(
      <Analytics
        records={[
          record({ date: "2010-12-01", amount: 20 }),
          record({ date: "2010-12-01", amount: -5 }),
          record({ date: "2010-12-02", amount: 30 }),
        ]}
      />,
    );

    const trend = within(
      screen.getByRole("region", { name: "Transaction value trend" }),
    );

    expect(trend.getAllByRole("listitem")).toHaveLength(2);

    // Simulate the records passed in after selecting December 1.
    rerender(
      <Analytics
        records={[
          record({ date: "2010-12-01", amount: 20 }),
          record({ date: "2010-12-01", amount: -5 }),
        ]}
      />,
    );

    expect(trend.getAllByRole("listitem")).toHaveLength(1);
    expect(trend.getByText("2010-12-01")).toBeTruthy();
    expect(trend.getByText("money:15")).toBeTruthy();
    expect(trend.queryByText("2010-12-02")).toBeNull();

    // Simulate selecting December 2.
    rerender(
      <Analytics records={[record({ date: "2010-12-02", amount: 30 })]} />,
    );

    expect(trend.getAllByRole("listitem")).toHaveLength(1);
    expect(trend.getByText("2010-12-02")).toBeTruthy();
    expect(trend.getByText("money:30")).toBeTruthy();
    expect(trend.queryByText("2010-12-01")).toBeNull();
  });
});

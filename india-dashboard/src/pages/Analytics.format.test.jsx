// @vitest-environment jsdom
// src/pages/Analytics.format.test.jsx
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import Analytics from "./Analytics";
import { formatMoney } from "../utils/format";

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

afterEach(cleanup);

describe("Analytics with the real money formatter", () => {
  it("formats positive and negative chart totals with formatMoney", () => {
    render(
      <Analytics
        records={[
          {
            invoiceNo: "100",
            date: "2024-01-01",
            stockCode: "A",
            amount: 25.5,
          },
          {
            invoiceNo: "101",
            date: "2024-01-02",
            stockCode: "B",
            amount: -10,
          },
        ]}
      />,
    );

    const trend = within(
      screen.getByRole("region", { name: "Transaction value trend" }),
    );
    const products = within(
      screen.getByRole("region", { name: "Product analysis" }),
    );

    expect(trend.getByText(formatMoney(25.5))).toBeTruthy();
    expect(trend.getByText(formatMoney(-10))).toBeTruthy();
    expect(products.getByText(formatMoney(25.5))).toBeTruthy();
    expect(products.getByText(formatMoney(-10))).toBeTruthy();
    expect(screen.getByText(formatMoney(15.5))).toBeTruthy();
  });
});

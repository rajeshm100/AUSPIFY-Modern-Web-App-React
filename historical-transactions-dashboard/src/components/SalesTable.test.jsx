// src/components/SalesTable.test.jsx
// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import SalesTable from "./SalesTable";

describe("SalesTable", () => {
  it("shows stock codes instead of the category column", () => {
    render(
      <SalesTable
        records={[
          {
            id: "sale-1",
            date: "2024-01-15",
            customer: "Customer A",
            category: "Gifts",
            stockCode: "ABC123",
            status: "Complete",
            amount: 100,
          },
        ]}
      />,
    );

    expect(
      screen.getByRole("columnheader", { name: "Stock code" }),
    ).toBeTruthy();
    expect(screen.queryByRole("columnheader", { name: "Category" })).toBeNull();

    const row = screen.getByText("sale-1").closest("tr");
    expect(within(row).getByText("ABC123")).toBeTruthy();
  });

  it("shows a dash when a stock code is missing", () => {
    render(
      <SalesTable
        records={[
          {
            id: "sale-2",
            date: "2024-01-15",
            customer: "Customer B",
            status: "Complete",
            amount: 50,
          },
        ]}
      />,
    );

    const row = screen.getByText("sale-2").closest("tr");
    expect(within(row).getByText("—")).toBeTruthy();
  });
});

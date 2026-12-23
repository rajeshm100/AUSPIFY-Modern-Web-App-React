 // src/components/SalesTable.test.jsx
// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import SalesTable from "./SalesTable";

describe("SalesTable", () => {
  it("shows description immediately after stock code", () => {
    render(
      <SalesTable
        records={[
          {
            id: "sale-1",
            date: "2024-01-15",
            customer: "Customer A",
            category: "Gifts",
            stockCode: "ABC123",
            description: "Ceramic mug",
            status: "Complete",
            amount: 100,
          },
        ]}
      />,
    );

    const headers = screen.getAllByRole("columnheader");
    const stockIndex = headers.findIndex(
      (header) => header.textContent === "Stock code",
    );

    expect(stockIndex).toBeGreaterThanOrEqual(0);
    expect(headers[stockIndex + 1].textContent).toBe("Description");
    expect(screen.queryByRole("columnheader", { name: "Category" })).toBeNull();

    const row = screen.getByText("sale-1").closest("tr");
    const cells = within(row).getAllByRole("cell");

    expect(cells[stockIndex].textContent).toBe("ABC123");
    expect(cells[stockIndex + 1].textContent).toBe("Ceramic mug");
  });

  it("shows a dash when stock code and description are missing", () => {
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
    const cells = within(row).getAllByRole("cell");

    expect(cells[3].textContent).toBe("—");
    expect(cells[4].textContent).toBe("—");
  });

  it("shows a dash when the description is blank", () => {
    render(
      <SalesTable
        records={[
          {
            id: "sale-3",
            date: "2024-01-15",
            customer: "Customer C",
            stockCode: "XYZ789",
            description: "   ",
            status: "Complete",
            amount: 25,
          },
        ]}
      />,
    );

    const row = screen.getByText("sale-3").closest("tr");
    const cells = within(row).getAllByRole("cell");

    expect(cells[4].textContent).toBe("—");
  });
}); 
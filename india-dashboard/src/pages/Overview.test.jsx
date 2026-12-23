// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Overview from "./Overview";

vi.mock("../components/Card", () => ({
  default: ({ title, children }) => (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  ),
}));

vi.mock("../components/StatTile", () => ({
  default: ({ label, value }) => (
    <div>
      <span>{label}</span>: <span>{value}</span>
    </div>
  ),
}));

vi.mock("../components/SalesTable", () => ({
  default: ({ records }) => (
    <ul aria-label="Recent records">
      {records.map((record) => (
        <li key={record.id}>{record.id}</li>
      ))}
    </ul>
  ),
}));

describe("Overview", () => {
  it("calculates metrics and shows the five most recent lines", () => {
    const records = [
      { id: "a", invoiceNo: "100", date: "2024-01-01", amount: 10 },
      { id: "b", invoiceNo: "100", date: "2024-01-02", amount: 5 },
      { id: "c", invoiceNo: "C101", date: "2024-01-03", amount: -3 },
      { id: "d", invoiceNo: "102", date: "2024-01-04", amount: 4 },
      { id: "e", invoiceNo: "103", date: "2024-01-05", amount: 8 },
      { id: "f", invoiceNo: "104", date: "2024-01-06", amount: 6 },
    ];

    render(<Overview records={records} />);

    expect(
      screen.getByText("Net transaction value").parentElement.textContent,
    ).toContain("£30.00");
    expect(
      screen.getByText("Distinct invoices").parentElement.textContent,
    ).toContain("5");
    expect(
      screen.getByText("Average line value").parentElement.textContent,
    ).toContain("£5.00");
    expect(
      screen.getByText("Matching lines").parentElement.textContent,
    ).toContain("6");

    const recent = screen.getByRole("list", { name: "Recent records" });
    expect(
      Array.from(recent.querySelectorAll("li"), (item) => item.textContent),
    ).toEqual(["f", "e", "d", "c", "b"]);
  });
});

// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Reports from "./Reports";

afterEach(cleanup);

vi.mock("../components/Card", () => ({
  default: ({ title, children }) => (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  ),
}));

vi.mock("../components/SalesTable", () => ({
  default: ({ records }) => (
    <ul aria-label="Displayed records">
      {records.map((record) => (
        <li key={record.id}>{record.id}</li>
      ))}
    </ul>
  ),
}));

function makeRecords(count) {
  return Array.from({ length: count }, (_, index) => ({
    id: `record-${index + 1}`,
  }));
}

describe("Reports pagination", () => {
  it("shows 50 records per page and navigates between pages", () => {
    render(<Reports records={makeRecords(51)} />);

    expect(screen.getByText("Showing 1–50 of 51 matching lines.")).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(50);
    expect(screen.getByRole("button", { name: "Previous" }).disabled).toBe(
      true,
    );

    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(
      screen.getByText("Showing 51–51 of 51 matching lines."),
    ).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("record-51")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Next" }).disabled).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Previous" }));
    expect(screen.getByText("record-1")).toBeTruthy();
  });

  it("clamps the displayed page when the record count shrinks", () => {
    const records = makeRecords(51);
    const { rerender } = render(<Reports records={records} />);

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    rerender(<Reports records={records.slice(0, 10)} />);

    expect(screen.getByText("Showing 1–10 of 10 matching lines.")).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(10);
    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
  });

  it("stays on page 1 when results shrink and then expand", () => {
    const records = makeRecords(51);
    const { rerender } = render(<Reports records={records} />);

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("record-51")).toBeTruthy();

    rerender(<Reports records={records.slice(0, 10)} />);
    expect(screen.getByText("Showing 1–10 of 10 matching lines.")).toBeTruthy();

    rerender(<Reports records={records} />);
    expect(screen.getByText("Showing 1–50 of 51 matching lines.")).toBeTruthy();
    expect(screen.getByText("record-1")).toBeTruthy();
    expect(screen.queryByText("record-51")).toBeNull();
  });
});

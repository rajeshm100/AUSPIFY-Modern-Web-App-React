// src/utils/format.test.js
import { describe, expect, it } from "vitest";
import { formatMoney } from "./format";

describe("formatMoney", () => {
  it("formats positive amounts in GBP", () => {
    expect(formatMoney(25.5)).toBe("£25.50");
  });

  it("formats negative amounts in GBP", () => {
    expect(formatMoney(-25.5)).toBe("-£25.50");
  });

  it("formats zero in GBP", () => {
    expect(formatMoney(0)).toBe("£0.00");
  });
});
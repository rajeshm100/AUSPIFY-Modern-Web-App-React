import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const transactions = [
  {
    invoiceNo: "100",
    invoiceDate: "2010-12-01T09:00:00",
    stockCode: "A",
    description: "First product",
    quantity: 2,
    unitPrice: 5,
    customerId: "1",
  },
  {
    invoiceNo: "101",
    invoiceDate: "2010-12-02T10:00:00",
    stockCode: "B",
    description: "Second product",
    quantity: 1,
    unitPrice: 8,
    customerId: "2",
  },
];

describe("dashboard date filtering", () => {
  let fetchDashboardData;

  beforeEach(async () => {
    vi.resetModules();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => transactions,
      }),
    );
    ({ fetchDashboardData } = await import("./dashboardService"));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns both dates by default and for All dates", async () => {
    const defaultResult = await fetchDashboardData();
    const allResult = await fetchDashboardData({ period: "all" });

    expect(defaultResult.records.map((record) => record.date)).toEqual([
      "2010-12-01",
      "2010-12-02",
    ]);
    expect(allResult.records).toEqual(defaultResult.records);
  });

  it.each(["2010-12-01", "2010-12-02"])(
    "returns only records for %s",
    async (date) => {
      const { records } = await fetchDashboardData({ period: date });

      expect(records).toHaveLength(1);
      expect(records[0].date).toBe(date);
    },
  );

  it("combines the date and search filters", async () => {
    const matching = await fetchDashboardData({
      period: "2010-12-01",
      search: "first",
    });
    const nonmatching = await fetchDashboardData({
      period: "2010-12-02",
      search: "first",
    });

    expect(matching.records).toHaveLength(1);
    expect(nonmatching.records).toHaveLength(0);
  });
});

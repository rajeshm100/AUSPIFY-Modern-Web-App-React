// src/services/dashboardService.test.js
// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const transactions = [
  {
    invoiceNo: "100",
    invoiceDate: "2024-01-10T12:00:00",
    customerId: "42",
    description: "Blue mug",
    stockCode: "MUG",
    quantity: 2,
    unitPrice: 3.5,
    country: "United Kingdom",
  },
  {
    invoiceNo: "C101",
    invoiceDate: "2024-01-04T12:00:00",
    customerId: null,
    description: "Red plate",
    stockCode: "PLATE",
    quantity: -1,
    unitPrice: 4,
    country: "",
  },
  {
    invoiceNo: "102",
    invoiceDate: "2024-01-03T12:00:00",
    customerId: "99",
    description: "Green bowl",
    stockCode: "BOWL",
    quantity: -2,
    unitPrice: 5,
    country: "France",
  },
];

function response(data = transactions) {
  return { ok: true, json: vi.fn().mockResolvedValue(data) };
}

function deferred() {
  let resolve;
  const promise = new Promise((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

describe("fetchDashboardData", () => {
  let fetchDashboardData;
  let fetchMock;

  beforeEach(async () => {
    // Each test gets a fresh module-level recordsPromise cache.
    vi.resetModules();
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    ({ fetchDashboardData } = await import("./dashboardService"));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("maps transactions and filters the inclusive seven-day period", async () => {
    fetchMock.mockResolvedValue(response());

    const { records } = await fetchDashboardData({
      period: "7d",
      category: "all",
      search: "",
    });

    expect(records).toHaveLength(2);
    expect(records[0]).toMatchObject({
      id: "100-0",
      invoiceNo: "100",
      date: "2024-01-10",
      customer: "Customer 42",
      category: "Uncategorized",
      status: "Unknown",
      amount: 7,
      description: "Blue mug",
      stockCode: "MUG",
      quantity: 2,
      unitPrice: 3.5,
      country: "United Kingdom",
    });
    expect(records[1]).toMatchObject({
      id: "C101-1",
      customer: "Unknown customer",
      status: "Cancelled",
      amount: -4,
      country: "Unknown",
    });
  });

  it("reuses cached records while applying new filters", async () => {
    fetchMock.mockResolvedValue(response());

    const all = await fetchDashboardData({ period: "30d" });
    const search = await fetchDashboardData({
      period: "30d",
      search: "  bLuE  ",
    });
    const category = await fetchDashboardData({
      period: "30d",
      category: "Uncategorized",
    });
    const noCategoryMatch = await fetchDashboardData({
      period: "30d",
      category: "Other",
    });

    expect(all.records).toHaveLength(3);
    expect(all.records[2].status).toBe("Return");
    expect(search.records.map((record) => record.invoiceNo)).toEqual(["100"]);
    expect(category.records).toHaveLength(3);
    expect(noCategoryMatch.records).toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("shares an in-flight load between callers", async () => {
    const pending = deferred();
    fetchMock.mockReturnValue(pending.promise);

    const first = fetchDashboardData({ search: "mug" });
    const second = fetchDashboardData({ search: "plate" });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    pending.resolve(response());

    const [firstResult, secondResult] = await Promise.all([first, second]);
    expect(firstResult.records.map((record) => record.invoiceNo)).toEqual([
      "100",
    ]);
    expect(secondResult.records.map((record) => record.invoiceNo)).toEqual([
      "C101",
    ]);
  });

  it("aborts one caller without cancelling the shared load", async () => {
    const pending = deferred();
    fetchMock.mockReturnValue(pending.promise);
    const controller = new AbortController();

    const aborted = fetchDashboardData({}, { signal: controller.signal });
    const other = fetchDashboardData({});
    const rejection = expect(aborted).rejects.toMatchObject({
      name: "AbortError",
    });

    controller.abort();
    await rejection;
    pending.resolve(response());

    await expect(other).resolves.toMatchObject({
      records: expect.arrayContaining([
        expect.objectContaining({ id: "100-0" }),
      ]),
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("retries after a failed load", async () => {
    fetchMock
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValueOnce(response());

    await expect(fetchDashboardData({})).rejects.toThrow(
      "Failed to load transactions (503).",
    );
    await expect(fetchDashboardData({})).resolves.toMatchObject({
      records: expect.any(Array),
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("rejects non-array data and allows a subsequent retry", async () => {
    fetchMock
      .mockResolvedValueOnce(response({ unexpected: true }))
      .mockResolvedValueOnce(response());

    await expect(fetchDashboardData({})).rejects.toThrow(
      "Transaction data must be a JSON array.",
    );
    await expect(fetchDashboardData({})).resolves.toMatchObject({
      records: expect.any(Array),
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not start a load when the signal is already aborted", async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      fetchDashboardData({}, { signal: controller.signal }),
    ).rejects.toMatchObject({ name: "AbortError" });

    expect(fetchMock).not.toHaveBeenCalled();
  });
  it.each([
    ["30d", 30],
    ["90d", 90],
  ])(
    "includes the exact %s boundary and excludes the day before it",
    async (period, days) => {
      const latest = new Date("2024-01-10T12:00:00Z");

      function transactionAtDaysBefore(id, daysBefore) {
        const date = new Date(
          latest.getTime() - daysBefore * 24 * 60 * 60 * 1000,
        );

        return {
          ...transactions[0],
          invoiceNo: id,
          invoiceDate: date.toISOString(),
        };
      }

      fetchMock.mockResolvedValue(
        response([
          transactionAtDaysBefore("latest", 0),
          transactionAtDaysBefore("inside", days - 1),
          transactionAtDaysBefore("boundary", days),
          transactionAtDaysBefore("outside", days + 1),
        ]),
      );

      const { records } = await fetchDashboardData({
        period,
        category: "all",
        search: "",
      });

      expect(records.map((record) => record.invoiceNo)).toEqual([
        "latest",
        "inside",
        "boundary",
      ]);
    },
  );

  it("applies period, category, and search together and retains negative amounts", async () => {
    fetchMock.mockResolvedValue(response());

    const { records } = await fetchDashboardData({
      period: "30d",
      category: "Uncategorized",
      search: "  pLaTe  ",
    });

    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({
      invoiceNo: "C101",
      amount: -4,
      status: "Cancelled",
    });
  });

  it("returns an empty result when combined filters have no match", async () => {
    fetchMock.mockResolvedValue(response());

    const { records } = await fetchDashboardData({
      period: "30d",
      category: "Other",
      search: "plate",
    });

    expect(records).toEqual([]);
  });
});

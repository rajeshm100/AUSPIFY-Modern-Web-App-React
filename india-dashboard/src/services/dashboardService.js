// src/services/dashboardService.js

function subtractDays(dateString, days) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day - days));
  return date.toISOString().slice(0, 10);
}

function mapTransaction(transaction, index) {
  const quantity = Number(transaction.quantity);
  const unitPrice = Number(transaction.unitPrice);
  const invoiceNo = String(transaction.invoiceNo);

  return {
    // An invoice can contain multiple lines, so include the row index.
    id: `${invoiceNo}-${index}`,
    invoiceNo,
    date: transaction.invoiceDate.slice(0, 10),
    customer: transaction.customerId
      ? `Customer ${transaction.customerId}`
      : "Unknown customer",
    category: "Uncategorized",
    status: invoiceNo.startsWith("C")
      ? "Cancelled"
      : quantity < 0
        ? "Return"
        : "Unknown",
    amount: quantity * unitPrice,
    description: transaction.description || "",
    stockCode: String(transaction.stockCode),
    quantity,
    unitPrice,
    country: transaction.country || "Unknown",
  };
}

function filterRecords(records, filters = {}) {
  const { period = "30d", category = "all", search = "" } = filters;
  const searchTerm = search.trim().toLowerCase();
  const periodDays = { "7d": 7, "30d": 30, "90d": 90 };

  // Anchor relative periods to the latest date in the imported dataset.
  const latestDate = records.reduce(
    (latest, record) => (record.date > latest ? record.date : latest),
    "",
  );
  const firstDate =
    latestDate && periodDays[period]
      ? subtractDays(latestDate, periodDays[period] - 1)
      : null;

  return records.filter((record) => {
    const matchesPeriod =
      !firstDate || (record.date >= firstDate && record.date <= latestDate);
    const matchesCategory = category === "all" || record.category === category;
    const matchesSearch =
      !searchTerm ||
      [
        record.customer,
        record.id,
        record.invoiceNo,
        record.description,
        record.stockCode,
      ].some((value) => value.toLowerCase().includes(searchTerm));

    return matchesPeriod && matchesCategory && matchesSearch;
  });
}

 let recordsPromise;

function loadRecords() {
  if (!recordsPromise) {
    const url = `${import.meta.env.BASE_URL}data/online-retail.json`;

    recordsPromise = fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Failed to load transactions (${response.status}).`,
          );
        }
        return response.json();
      })
      .then((transactions) => {
        if (!Array.isArray(transactions)) {
          throw new Error("Transaction data must be a JSON array.");
        }
        return transactions.map(mapTransaction);
      })
      .catch((error) => {
        // Allow a later request to retry after a load failure.
        recordsPromise = undefined;
        throw error;
      });
  }

  return recordsPromise;
}

function waitForRecords(promise, signal) {
  if (!signal) return promise;

  if (signal.aborted) {
    return Promise.reject(new DOMException("Request aborted", "AbortError"));
  }

  return new Promise((resolve, reject) => {
    function onAbort() {
      reject(new DOMException("Request aborted", "AbortError"));
    }

    signal.addEventListener("abort", onAbort, { once: true });

    promise.then(
      (records) => {
        signal.removeEventListener("abort", onAbort);
        resolve(records);
      },
      (error) => {
        signal.removeEventListener("abort", onAbort);
        reject(error);
      },
    );
  });
}

 export async function fetchDashboardData(filters, { signal } = {}) {
  if (signal?.aborted) {
    throw new DOMException("Request aborted", "AbortError");
  }

  const records = await waitForRecords(loadRecords(), signal);
  return { records: filterRecords(records, filters) };
} 

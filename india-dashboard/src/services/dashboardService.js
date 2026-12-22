const categories = ["Software", "Services", "Hardware"];
const statuses = ["Completed", "Pending", "Refunded"];
const customers = [
  "Mumbai Retail Co.",
  "Delhi Enterprises",
  "Bengaluru Solutions",
  "Chennai Traders",
  "Pune Technologies",
  "Hyderabad Services",
];

function getIstDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function subtractDays(dateString, days) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day - days));

  return date.toISOString().slice(0, 10);
}

function createMockRecords() {
  const today = getIstDate();

  return Array.from({ length: 36 }, (_, index) => ({
    id: `sale-${String(index + 1).padStart(3, "0")}`,
    date: subtractDays(today, index * 3),
    customer: customers[index % customers.length],
    category: categories[index % categories.length],
    status: statuses[Math.floor(index / 3) % statuses.length],
    amount: 120000 + index * 17500,
  }));
}

// Generated once when the module loads and reused for the browser session.
const mockRecords = createMockRecords();

function filterRecords(filters) {
  const { period = "30d", category = "all", search = "" } = filters;
  const searchTerm = search.trim().toLowerCase();
  const today = getIstDate();
  const periodDays = { "7d": 7, "30d": 30, "90d": 90 };
  const firstDate = periodDays[period]
    ? subtractDays(today, periodDays[period] - 1)
    : null;
  return mockRecords.filter((record) => {
    const matchesPeriod =
      !firstDate || (record.date >= firstDate && record.date <= today);
    const matchesCategory = category === "all" || record.category === category;
    const matchesSearch =
      !searchTerm ||
      record.customer.toLowerCase().includes(searchTerm) ||
      record.id.toLowerCase().includes(searchTerm);

    return matchesPeriod && matchesCategory && matchesSearch;
  });
}

export function fetchDashboardData(filters, { signal } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Request aborted", "AbortError"));
      return;
    }

    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Request aborted", "AbortError"));
    };

    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);

      try {
        // Return copies so consumers cannot mutate the session's mock records.
        resolve({
          records: filterRecords(filters).map((record) => ({ ...record })),
        });
      } catch (error) {
        reject(error);
      }
    }, 400);

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}
 
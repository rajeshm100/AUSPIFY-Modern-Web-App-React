# Online Retail Dashboard Contracts

## Record

Each record represents one imported transaction line:

{
id: "536365-0", // Invoice number plus source row index
invoiceNo: "536365",
date: "2010-12-01", // YYYY-MM-DD from the source invoice date
customer: "Customer 17850",
category: "Uncategorized",
status: "Unknown", // Cancelled, Return, or Unknown
amount: 15.30, // quantity \* unitPrice; can be negative
description: "Product description",
stockCode: "85123A",
quantity: 6,
unitPrice: 2.55,
country: "United Kingdom"
}

- IDs are stable while the source rows and their ordering remain unchanged.
- Amounts are transaction values, not paise. Confirm the source currency
  before displaying a currency symbol.
- Status is Cancelled when the invoice number starts with "C"; otherwise,
  Return when quantity is negative; otherwise, Unknown.
- Counts include all matching transaction lines and statuses.
- Net transaction value is the sum of matching line amounts, including
  negative amounts. It is not defined as completed revenue.
- No tax treatment is implied.

## Filters

{
period: "30d", // "7d", "30d", "90d", or "all"
category: "all", // "all" or an exact category
search: ""
}

- Relative periods end on the latest source calendar date in the entire
  imported dataset. The 7d period includes the preceding 6 calendar days;
  the 30d and 90d periods include the preceding 30 and 90 calendar days,
  respectively. Both endpoints are inclusive.
- Category matching is exact. The current adapter assigns every record
  "Uncategorized".
- Search is trimmed and case-insensitive. It matches a substring of
  customer, record ID, invoice number, description, or stock code.
- All filters apply together across all views.

## Formatting

- Display amounts in the confirmed source currency; do not divide by 100.
- Preserve the source calendar date when displaying dates.
- Do not imply an IST conversion or tax calculation.

## Service and hook

fetchDashboardData(filters, { signal } = {})
// Promise<{ records: Record[] }>

useDashboardData(filters)
// { records, loading, error, refresh }

- The service rejects on load failure and supports cancellation of an
  individual caller's wait. Cancellation does not stop the shared fetch.
- Successfully loaded records are cached for the page session. A refresh
  reapplies filters to the cached data; it does not force a new download.
- A failed load can be retried.
- The hook fetches when filters change or refresh is called. New requests
  supersede old ones; aborts are not shown as errors.
- The UI provides loading, error, retry, and empty states.
- A future REST adapter must preserve the agreed filtering and return shape.

## Derived data and charts

- Compute metrics and charts from the returned records.
- Net transaction value: sum of all matching amounts.
- Distinct invoices: count unique invoice numbers.
- Matching lines: count matching records.
- Trend: net transaction value grouped by source calendar date, ascending.
- Product analysis: net transaction value grouped by stock code.
- Charts provide a textual summary or equivalent accessible data and show
  an empty state when no records match.

## Component and UI contracts

- Pages receive filtered records; they do not fetch them.
- Page names are "overview", "analytics", and "reports".
- Controls have labels and visible keyboard focus.
- Reusable components and CSS tokens follow the project's documented
  conventions.

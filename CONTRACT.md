 # India Dashboard Contracts

## Record

{
  id: "sale-001",
  date: "2026-05-01",       // YYYY-MM-DD; IST calendar date
  customer: "Mumbai Retail Co.",
  category: "Software",
  status: "Completed",      // Completed, Pending, or Refunded
  amount: 120000            // INR, stored in paise
}

Categories: Software, Services, Hardware.

Amounts are non-negative integers in paise. Revenue is the sum of
Completed amounts. Counts include all matching statuses. Amounts are
mock transaction totals; no GST calculation or tax treatment is implied.

## Filters

{
  period: "30d",            // "7d", "30d", "90d", or "all"
  category: "all",          // "all" or an exact category
  search: ""                // customer or record ID substring
}

- Periods include today and the previous 6, 29, or 89 IST calendar days.
- Search is trimmed and case-insensitive.
- All filters apply together across all views.
- Mock dates are generated relative to the current IST date. Records remain
  unchanged during a browser session.

## Formatting

- Display money in INR using `Intl.NumberFormat("en-IN", ...)`.
- Convert paise to rupees for display.
- Display dates in day-month-year format using `en-IN` and
  `Asia/Kolkata`; preserve the record's IST calendar date.

## Service and hook

fetchDashboardData(filters, { signal } = {})
  // Promise<{ records: Record[] }>

useDashboardData(filters)
  // { records, loading, error, refresh }

- The service supports cancellation and rejects on failure.
- The hook fetches when filters change or refresh is called.
- New requests supersede old ones; aborts are not shown as errors.
- Loading, error, retry, and empty states are visible.
- A future REST adapter must preserve the service's filtering and return shape.

## Derived data

- Compute totals and charts from the returned records.
- Trend: completed revenue grouped by IST date, ascending.
- Categories: completed revenue grouped by category.
- Charts show an empty state when no completed revenue exists.

## Component props

Card        { title, children, className? }
StatTile    { label, value, description? }
Sidebar     { activePage, onNavigate }
Header      { filters, onFilterChange, onRefresh, loading }
ChartWidget { title, children, empty, emptyMessage? }
DataTable   { records }
Overview    { records }
Analytics   { records }
Reports     { records }

- Page names: "overview", "analytics", "reports".
- `onFilterChange(name, value)` updates one filter.
- Pages receive filtered records; they do not fetch them.
- Charts provide a textual summary or equivalent accessible data.

## CSS tokens and naming

--color-bg          --color-surface     --color-text
--color-muted       --color-border      --color-primary
--color-success     --color-danger
--space-1           --space-2           --space-3
--space-4           --space-6           --space-8
--radius-sm         --radius-md         --radius-lg
--shadow-card

Components use PascalCase, hooks use useCamelCase, and CSS Module classes
use camelCase. Controls have labels and visible keyboard focus.
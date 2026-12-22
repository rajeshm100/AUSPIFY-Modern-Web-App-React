PLAN.md

# India Dashboard Plan

## Goal

Build a responsive dashboard for exploring mock Indian sales data, with
amounts in INR and dates interpreted in India Standard Time (IST).

## Architecture

- React functional components and hooks manage navigation and filters.
- CSS Modules style components; global CSS supplies shared tokens.
- A mock asynchronous service provides filtered sales records.
- Two lightweight SVG charts show revenue trends and category totals.
- The service can later be replaced by a REST API.

## Structure

src/
components/ # Card, StatTile, Sidebar, Header, ChartWidget, DataTable
data/ # Mock records and dashboard service
hooks/ # useDashboardData
pages/ # Overview, Analytics, Reports
styles/ # Global reset and design tokens
App.jsx
main.jsx
PLAN.md
CONTRACT.md
README.md

Each styled component uses a matching \*.module.css file.

# Stage checklist

- [x] Stage 0: Plan and agree on contracts.
- [ ] Stage 1: Scaffold Vite and build the responsive navigation shell.
- [ ] Stage 2: Add reusable UI, filters, mock service, and request states.
- [ ] Stage 3: Add trend and category charts.
- [ ] Stage 4: Check accessibility and responsiveness, build, and document deployment.

## Stage 0: Plan and contracts

- [x] Define the dashboard plan and contracts.
- [x] Adopt the online retail dataset as the dashboard data source.

## Stage 1: Vite and navigation shell

- [ ] Verify navigation between Overview, Analytics, and Reports.
- [ ] Verify the navigation shell at desktop and mobile widths.
- [ ] Confirm the production build succeeds.

## Stage 2: Retail data, filters, and request states

- [ ] Use the retail record shape defined in CONTRACT.md.
- [ ] Apply period, category, and search filters together across all views.
- [ ] Anchor relative periods to the latest date in the full dataset.
- [ ] Display net transaction value, distinct invoices, and matching lines.
- [ ] Confirm the dataset currency and format amounts accordingly.
- [ ] Preserve source calendar dates when displaying them.
- [ ] Verify loading, error, retry, and empty states.
- [ ] Verify that new requests supersede old ones and aborts are not
      displayed as errors.
- [ ] Verify reusable components and shared filter behavior.

## Stage 3: Charts

- [ ] Show net transaction value by source calendar date, in ascending order.
- [ ] Show net transaction value by product stock code.
- [ ] Compute both charts from filtered records, including negative amounts.
- [ ] Provide accessible text summaries or equivalent data.
- [ ] Show an empty state when no records match.
- [ ] Decide how to present products when many stock codes match.

## Stage 4: Accessibility, responsiveness, and deployment

- [ ] Verify control labels and visible keyboard focus.
- [ ] Check keyboard navigation and chart accessibility.
- [ ] Verify layouts and dashboard behavior on desktop and mobile.
- [ ] Verify the production build and live deployment.
- [ ] Confirm deployment instructions and configuration are documented.

## Data and views

- Use fictional Indian customers and sales records.
- Overview: summary tiles and recent records.
- Analytics: daily revenue line chart and category revenue bar chart.
- Reports: complete filtered table.
- All views share period, category, and search filters.

## Deployment

1. Push the finished project to GitHub.
2. Import it into Vercel or Netlify.
3. Set build command to `npm run build` and output directory to `dist`.
4. Deploy and check the live dashboard on desktop and mobile.

State-based navigation does not require route rewrite configuration.

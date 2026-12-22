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
  components/  # Card, StatTile, Sidebar, Header, ChartWidget, DataTable
  data/        # Mock records and dashboard service
  hooks/       # useDashboardData
  pages/       # Overview, Analytics, Reports
  styles/      # Global reset and design tokens
  App.jsx
  main.jsx
PLAN.md
CONTRACT.md
README.md

Each styled component uses a matching *.module.css file.

## Stage checklist

- [x] Stage 0: Plan and agree on contracts.
- [ ] Stage 1: Scaffold Vite and build the responsive navigation shell.
- [ ] Stage 2: Add reusable UI, filters, mock service, and request states.
- [ ] Stage 3: Add trend and category charts.
- [ ] Stage 4: Check accessibility and responsiveness, build, and document deployment.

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
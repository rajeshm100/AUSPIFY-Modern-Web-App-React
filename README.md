# AUSPIFY Modern Web App

A React dashboard for exploring historical sales transactions through overview,
analytics, and reports pages.

- **Live application:** https://auspify-modern-web-app-react.vercel.app/
- **Repository:** https://github.com/rajeshm100/AUSPIFY-Modern-Web-App-React

## Features

- Overview dashboard for sales data
- Analytics charts and visualizations
- Reports and sales tables
- Description column immediately after Stock code
- Dash fallback for missing or blank stock codes and descriptions

## Screenshots

![Application screenshot 1](./historical-transactions-dashboard/src/assets/screenshot1.png)

![Application screenshot 2](./historical-transactions-dashboard/src/assets/screenshot2.png)

![Application screenshot 3](./historical-transactions-dashboard/src/assets/screenshot3.png)

## Tech stack

- React and React DOM
- Vite
- Vitest and React Testing Library
- ESLint
- CSS and CSS Modules

## Prerequisites

- Node.js and npm compatible with the project's dependencies
- Git

## Getting started

Clone the repository and enter the application directory:

```bash
git clone https://github.com/rajeshm100/AUSPIFY-Modern-Web-App-React.git
cd AUSPIFY-Modern-Web-App-React/historical-transactions-dashboard
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL printed in the terminal.

## Available commands

Run these commands from the `historical-transactions-dashboard` directory:

| Command            | Description                           |
| ------------------ | ------------------------------------- |
| `npm run dev`      | Start the development server.         |
| `npm test`         | Start Vitest.                         |
| `npm run test:run` | Run the test suite once.              |
| `npm run lint`     | Check the project with ESLint.        |
| `npm run build`    | Create a production build in `dist/`. |
| `npm run preview`  | Preview the production build locally. |

## Data

The dashboard's JSON data file is located at
`historical-transactions-dashboard/public/data/online-retail.json`.

The repository also includes an Online Retail spreadsheet and a conversion
script in `historical-transactions-dashboard/src/scripts/`.

## Project structure

```text
AUSPIFY-Modern-Web-App-React/
├── README.md
└── historical-transactions-dashboard/
    ├── public/
    │   └── data/
    │       └── online-retail.json
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   ├── hooks/
    │   ├── pages/
    │   ├── scripts/
    │   ├── services/
    │   ├── styles/
    │   ├── utils/
    │   ├── App.jsx
    │   └── main.jsx
    ├── package.json
    └── vite.config.js
```

## Deployment

The application is deployed on Vercel:

https://auspify-modern-web-app-react.vercel.app/

When the Vercel Git integration is configured, pushes to the production branch
can trigger production deployments.

## Contributing

1. Fork the repository and create a branch.
2. Make your changes and add or update tests.
3. Run `npm run test:run`, `npm run lint`, and `npm run build` from the
   application directory.
4. Open a pull request describing your changes.

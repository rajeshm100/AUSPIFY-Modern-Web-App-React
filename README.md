# AUSPIFY Modern Web App

A React dashboard for exploring historical sales transactions through
overview, analytics, and reports pages.

- **Live application:** https://auspify-modern-web-app-react.vercel.app/
- **Repository:** https://github.com/rajeshm100/AUSPIFY-Modern-Web-App-React

## Features

- Overview dashboard for sales data
- Analytics and reports pages
- Sales table with a Description column immediately after Stock code
- Dash fallback for missing or blank descriptions

## Screenshots

![Application screenshot 1](./historical-transactions-dashboard/src/assets/screenshot1.png)

![Application screenshot 2](./historical-transactions-dashboard/src/assets/screenshot2.png)

![Application screenshot 3](./historical-transactions-dashboard/src/assets/screenshot3.png)

Add the screenshot files to `historical-transactions-dashboard/src/assets/`
for these links to work.

## Tech stack

- React and React DOM
- Vite
- Vitest and React Testing Library
- ESLint
- CSS and CSS Modules
- Python and pandas for data conversion

## Prerequisites

- Node.js and npm compatible with the project's dependencies
- Git
- Python, if you want to regenerate the JSON data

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

## Data preparation

The dashboard uses JSON converted from the Online Retail Excel spreadsheet.
The source dataset is available from the
[UCI Machine Learning Repository: Online Retail](https://archive.ics.uci.edu/dataset/352/online+retail).

**Dataset attribution:** Chen, D. (2015). _Online Retail_ [Dataset].
UCI Machine Learning Repository. https://doi.org/10.24432/C5BW33

Download the dataset and place `Online Retail.xlsx` in
`historical-transactions-dashboard/src/scripts/online+retail/`.
Python is only needed to regenerate the JSON data.

From the `historical-transactions-dashboard` directory, install the required
packages:

```powershell
python -m pip install pandas openpyxl
```

Run the conversion:

```powershell
python .\src\scripts\convert_online_retail.py ".\src\scripts\online+retail\Online Retail.xlsx"
```

By default, the script writes up to 5,000 records to
`public/data/online-retail.json`. It checks for required columns, removes rows
missing an invoice number, stock code, or valid invoice date, and formats dates
as ISO strings.

To change the record limit or output path:

```powershell
python .\src\scripts\convert_online_retail.py ".\src\scripts\online+retail\Online Retail.xlsx" --limit 10000 --output ".\public\data\online-retail.json"
```

Running the script with an existing output path overwrites that file.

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
    │   │   ├── convert_online_retail.py
    │   │   └── online+retail/
    │   │       └── Online Retail.xlsx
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

## Contributing

1. Fork the repository and create a branch.
2. Make your changes and add or update tests.
3. Run `npm run test:run`, `npm run lint`, and `npm run build` from the
   application directory.
4. Open a pull request describing your changes.

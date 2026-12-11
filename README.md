# SpendWise — Personal Expense Tracker

SpendWise is a simple personal expense tracker built as a college Project Management with Git project. It lets a user record everyday expenses, review transactions, and see basic spending summaries.

## Features
- Dashboard with total, monthly, and daily expense summaries
- Add, edit, and delete expenses
- Transaction history
- Search and filter by category and date
- Monthly and category-wise reports
- Browser LocalStorage persistence
- Responsive interface

## Technology
- React + Vite
- JavaScript
- CSS
- React Router
- Recharts
- Lucide React
- LocalStorage
- Git + GitHub

## Run locally
Requirements: Node.js and npm.

```bash
git clone <YOUR_REPOSITORY_URL>
cd personal-expense-tracker
npm install
npm run dev
```

Open the local URL printed by Vite in your browser.

## Build
```bash
npm run build
npm run preview
```

## Project structure
```text
src/
  assets/
  components/
  pages/
  utils/
  App.jsx
  main.jsx
  index.css
docs/
public/
AGENTS.md
README.md
```

## Team
The project is planned for four members. See `docs/TASK_ALLOCATION.md` and `docs/GIT_WORKFLOW.md`.

## Data note
This is a demonstration application. Expense data is stored in the current browser's LocalStorage. Clearing browser site data can remove the records. It is not a secure financial record system.

## Project documentation
- `docs/PROJECT_PLAN.md`
- `docs/REQUIREMENTS.md`
- `docs/ARCHITECTURE.md`
- `docs/TASK_ALLOCATION.md`
- `docs/GIT_WORKFLOW.md`
- `docs/TESTING.md`
- `docs/RISK_REGISTER.md`

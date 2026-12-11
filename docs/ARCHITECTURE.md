# Architecture — SpendWise

## 1. Overview
SpendWise is a client-side React application. Vite runs the development server and creates the production build. Expense records are stored in the browser's LocalStorage.

## 2. Technology
- React + Vite
- JavaScript
- React Router
- CSS
- Recharts
- Lucide React
- LocalStorage

## 3. Suggested folder structure
```text
src/
  assets/
  components/
    Navbar.jsx
    Sidebar.jsx
    SummaryCard.jsx
    ExpenseForm.jsx
    ExpenseTable.jsx
    ConfirmDialog.jsx
  pages/
    Dashboard.jsx
    Transactions.jsx
    Reports.jsx
  utils/
    storage.js
    formatters.js
    expenseHelpers.js
  App.jsx
  main.jsx
  index.css
```

Keep the structure compact. Add or rename files only when the team agrees.

## 4. Application flow
1. `main.jsx` mounts the React application.
2. `App.jsx` configures shared layout and routes.
3. Pages request expense data through shared utility functions.
4. Add, edit, and delete actions update LocalStorage.
5. Updated data is reflected in dashboard cards, transaction history, and reports.

## 5. Shared data model
```js
{
  id: "unique-string",
  title: "Lunch",
  amount: 120,
  category: "Food",
  date: "2026-12-11",
  notes: "Optional note"
}
```

The date example is illustrative. Store dates consistently as `YYYY-MM-DD`. Store amount as a number, not a formatted currency string.

## 6. LocalStorage contract
Use one key: `spendwise_expenses`.

Recommended utility functions:
- `getExpenses()` — returns an array; returns an empty array if no valid data exists.
- `saveExpenses(expenses)` — writes the complete array.
- `addExpense(expense)` — adds one record.
- `updateExpense(id, updates)` — updates the matching record.
- `deleteExpense(id)` — removes the matching record.

Centralize storage access in `src/utils/storage.js`. Components should not each implement their own LocalStorage logic.

## 7. Shared module boundaries
- Dashboard: reads expense data and displays summary information.
- Expense management: owns add/edit/delete form interactions.
- Transactions: displays, searches, and filters records.
- Reports: derives monthly and category totals and displays charts.

All modules must use the same data model and storage utility. Coordinate shared-file changes before editing them.

## 8. Error and empty states
- If there are no expenses, show a helpful empty state.
- If LocalStorage contains invalid JSON, safely fall back to an empty array and avoid crashing.
- Validate values before saving.
- Ask for confirmation before deletion.

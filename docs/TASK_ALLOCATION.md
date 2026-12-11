# Task Allocation — Four-Member Team

## Team structure

| Member | Role | Main ownership |
|---|---|---|
| Member 1 — Project Lead | Setup, dashboard, integration | Repository, app shell, dashboard |
| Member 2 | Expense Management | Add, edit, delete, validation |
| Member 3 | Transactions | History, search, category/date filters |
| Member 4 | Reports | Monthly summaries and charts |

Replace the generic member labels with the actual names in the final submission.

## Member 1 — Project Lead and Dashboard
Tasks:
- Create and configure the repository.
- Set up React + Vite and shared dependencies.
- Create the application shell, navigation, and routes.
- Implement dashboard summary cards and recent expenses.
- Coordinate shared interfaces and integrate pull requests.
- Run final build and integration checks.

Suggested branch: `feature/dashboard`

## Member 2 — Expense Management
Tasks:
- Build the add-expense form.
- Implement required-field and positive-amount validation.
- Implement edit functionality.
- Implement delete functionality with confirmation.
- Use the agreed shared expense model and storage utility.

Suggested branch: `feature/expense-management`

## Member 3 — Transactions
Tasks:
- Build transaction history view.
- Display title, amount, category, and date.
- Implement title search.
- Implement category filter.
- Implement date or date-range filter.
- Provide an empty state when no records match.

Suggested branch: `feature/transactions`

## Member 4 — Reports
Tasks:
- Build reports page.
- Calculate category-wise totals.
- Calculate monthly totals.
- Display simple charts using Recharts.
- Handle the no-data state.
- Ensure chart values use the shared expense data.

Suggested branch: `feature/reports`

## Shared responsibilities
Every member should:
- Understand and test their assigned feature.
- Keep their branch up to date.
- Write clear commit messages.
- Review assigned pull requests where appropriate.
- Report bugs and integration problems.
- Contribute to testing and final documentation.

## Contribution integrity
Git commit authorship must identify the person who actually made the commit. If one person implements another member's task, record that honestly in the task notes or pull request. Do not switch author identity to create misleading contribution records. Members can make genuine contributions through implementation, testing, review, documentation, and approved pull requests.

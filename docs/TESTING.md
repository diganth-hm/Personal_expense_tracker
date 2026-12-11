# Testing Plan — SpendWise

## 1. Purpose
Verify that core expense tracking features work and that the application remains usable with empty, invalid, and normal data.

## 2. Test cases

| ID | Feature | Test | Expected result |
|---|---|---|---|
| TC-01 | App startup | Run the app locally | Dashboard loads without errors |
| TC-02 | Add expense | Enter valid title, amount, category, and date | Expense is saved and displayed |
| TC-03 | Validation | Submit with empty title | Clear validation message; no record saved |
| TC-04 | Validation | Enter zero or negative amount | Input is rejected |
| TC-05 | Edit expense | Change an existing expense | Updated values are displayed |
| TC-06 | Delete expense | Confirm deletion | Selected expense is removed |
| TC-07 | Cancel deletion | Cancel confirmation | Expense remains |
| TC-08 | Persistence | Refresh after adding an expense | Expense remains visible |
| TC-09 | Search | Search for an existing title | Matching records are shown |
| TC-10 | Category filter | Select a category | Only matching records are shown |
| TC-11 | Date filter | Select a date range | Records in range are shown |
| TC-12 | Reports | Add expenses in multiple categories | Chart totals match the records |
| TC-13 | Empty state | Clear all records | Helpful empty state is displayed |
| TC-14 | Responsive UI | Test a narrow viewport | Content remains usable without layout breakage |
| TC-15 | Production build | Run `npm run build` | Build completes successfully |

## 3. Test procedure
1. Install dependencies with `npm install`.
2. Start the app with `npm run dev`.
3. Execute each test case.
4. Record Pass or Fail and any defect.
5. Fix defects and retest affected features.
6. Run `npm run build` before final submission.

## 4. Test result record
Fill this table after actual testing.

| Test ID | Result (Pass/Fail) | Notes |
|---|---|---|
| TC-01 | Pending | |
| TC-02 | Pending | |
| TC-03 | Pending | |
| TC-04 | Pending | |
| TC-05 | Pending | |
| TC-06 | Pending | |
| TC-07 | Pending | |
| TC-08 | Pending | |
| TC-09 | Pending | |
| TC-10 | Pending | |
| TC-11 | Pending | |
| TC-12 | Pending | |
| TC-13 | Pending | |
| TC-14 | Pending | |
| TC-15 | Pending | |

Do not mark a test as passed until it has actually been executed.

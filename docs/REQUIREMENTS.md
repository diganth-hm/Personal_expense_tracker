# Requirements — SpendWise

## 1. Purpose
This document describes the minimum functional and non-functional requirements for the Personal Expense Tracker.

## 2. User
The application is a single-user demonstration. No registration or login is required.

## 3. Functional requirements

| ID | Requirement | Acceptance condition |
|---|---|---|
| FR-01 | View dashboard | User can see total, current-month, and today's expenses |
| FR-02 | Add expense | User can save an expense with title, amount, category, and date |
| FR-03 | Validate expense | Empty title, invalid amount, or missing required fields are rejected |
| FR-04 | View transactions | User can view saved expenses in a list or table |
| FR-05 | Edit expense | User can update an existing expense |
| FR-06 | Delete expense | User can delete an expense after confirming the action |
| FR-07 | Search expenses | User can search by expense title |
| FR-08 | Filter expenses | User can filter by category and date range |
| FR-09 | View reports | User can see category-wise and monthly spending charts |
| FR-10 | Persist data | Expenses remain after page refresh using LocalStorage |

## 4. Expense fields
- Title — required text
- Amount — required positive number
- Category — required selection
- Date — required date
- Notes — optional text

Allowed categories:
Food, Travel, Shopping, Bills, Education, Health, Entertainment, Other.

## 5. Non-functional requirements
- The interface should be simple and easy to understand.
- The application should work in a modern desktop or mobile browser.
- Common actions should provide clear feedback.
- Code should be readable and divided into logical components.
- The app should not require an internet connection after dependencies are installed, except where external assets are intentionally used.
- No sensitive financial or authentication data should be collected.

## 6. Out of scope
Authentication, bank integrations, payment gateway, cloud storage, multi-user support, recurring payments, budgets, and automated financial advice.

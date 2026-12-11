# AGENTS.md — Personal Expense Tracker

## Project purpose
Build a small, beginner-friendly personal expense tracker for a college Project Management with Git course. The application is a demonstration project, not a production financial product.

## Required technology
- React with Vite
- JavaScript (no TypeScript)
- CSS
- React Router for page navigation
- Recharts for simple charts
- Lucide React for icons
- Browser LocalStorage for persistence
- Git and GitHub for version control

## Scope
Implement only:
1. Dashboard with expense summaries and recent transactions.
2. Add, edit, and delete expenses.
3. Transaction history.
4. Search and category/date filters.
5. Monthly and category-wise reports.
6. LocalStorage persistence.
7. Responsive layout.

Do not add authentication, bank integrations, payment gateways, cloud sync, a backend, APIs, or multi-user accounts.

## Development rules
- Keep components small and understandable for beginners.
- Use functional React components and hooks.
- Use reusable components where useful, but avoid overengineering.
- Keep expense data operations in shared utility functions.
- Use one consistent expense data shape across all modules.
- Validate required fields and positive amounts.
- Store and retrieve data through the shared storage utility.
- Handle an empty expense list gracefully.
- Format currency as INR (₹) and dates consistently.
- Make the UI usable on desktop and mobile.
- Do not add dependencies without a clear need.
- Do not change another member's module or shared interfaces without coordinating first.
- Do not overwrite unfinished work.

## Shared expense data shape
Each expense must use:
- `id`: unique string
- `title`: string
- `amount`: number
- `category`: one of Food, Travel, Shopping, Bills, Education, Health, Entertainment, Other
- `date`: date string in `YYYY-MM-DD` format
- `notes`: optional string

## Git rules
- Keep `main` stable.
- Develop features on their assigned feature branches.
- Use small, meaningful commits.
- Use conventional commit prefixes: `feat`, `fix`, `docs`, `style`, `test`, `refactor`.
- Pull the latest base branch before starting or continuing work.
- Review diffs before committing.
- Merge through pull requests after review and testing.
- Never commit secrets, passwords, personal access tokens, or `.env` files.
- Git author identity must reflect the person who actually made the commit. Do not impersonate another member to manufacture contribution history.

## Quality checks
Before considering a feature complete:
- Run `npm run build`.
- Test the feature in the browser.
- Check empty, invalid, and normal input cases.
- Confirm LocalStorage persistence after refresh.
- Check for console errors.

## Documentation
Keep `README.md` and files in `docs/` accurate as implementation changes. Do not claim a feature is complete unless it has been implemented and tested.

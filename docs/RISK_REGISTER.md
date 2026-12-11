# Risk Register — SpendWise

| ID | Risk | Impact | Prevention or response |
|---|---|---|---|
| R-01 | Merge conflicts between feature branches | Medium | Agree on file ownership and shared interfaces; merge small pull requests frequently |
| R-02 | Different modules use different expense fields | High | Follow the shared data model in `ARCHITECTURE.md` |
| R-03 | LocalStorage data is malformed or missing | Medium | Validate parsed data and fall back safely to an empty array |
| R-04 | A feature is delayed | Medium | Keep scope small and track tasks using GitHub Issues |
| R-05 | Dependencies or build fail | Medium | Keep dependencies minimal and run the build regularly |
| R-06 | Credentials are exposed | High | Never commit passwords, tokens, or `.env` files; use individual account authentication |
| R-07 | One member's work is not integrated | Medium | Use branch status and pull-request tracking |
| R-08 | Documentation does not match the application | Medium | Update docs during development and verify before submission |

## Review
The team should review this register during development and add new risks if they arise.

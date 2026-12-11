# Git and GitHub Workflow

## 1. Repository rules
- `main` contains the stable integrated application.
- Do not develop features directly on `main`.
- Use one feature branch per assigned module.
- Merge completed work through pull requests.
- Keep credentials and tokens out of the repository.

## 2. Branch naming
| Work | Branch |
|---|---|
| Dashboard and app shell | `feature/dashboard` |
| Expense management | `feature/expense-management` |
| Transactions | `feature/transactions` |
| Reports | `feature/reports` |
| Bug fixes | `fix/short-description` |
| Documentation | `docs/short-description` |

## 3. Basic commands
```bash
# Clone the repository
git clone <REPOSITORY_URL>
cd personal-expense-tracker

# Check status
git status

# Create or switch to a feature branch
git switch -c feature/dashboard

# Stage and commit
git add .
git commit -m "feat: add dashboard summary cards"

# Push the branch
git push -u origin feature/dashboard
```

## 4. Keep a branch updated
```bash
git switch main
git pull origin main
git switch feature/dashboard
git merge main
```

Resolve any conflicts carefully, run the app, and test before pushing again.

## 5. Pull request checklist
Before opening a pull request:
- [ ] Branch has a focused set of changes.
- [ ] No passwords, tokens, or `.env` files are included.
- [ ] `npm run build` succeeds.
- [ ] Feature was tested in the browser.
- [ ] Shared data model and storage contract are followed.
- [ ] README or documentation is updated if needed.

Pull request description should include:
- What changed
- Which requirement/task it addresses
- How it was tested
- Screenshots for UI changes, where useful

## 6. Commit message examples
```text
feat: add expense form
feat: add category filter
fix: handle empty expense list
style: improve dashboard spacing
docs: update setup instructions
test: add expense validation checks
refactor: centralize localStorage operations
```

## 7. Using multiple GitHub accounts on one laptop
Git author identity and GitHub authentication are separate:
- `git config user.name` and `git config user.email` set the commit author.
- GitHub CLI or credential manager controls which account authenticates a push.

If team members use their own accounts, each member should authenticate their own account and perform or authorize their own contribution. Do not store another person's password or token in project files, shell history, scripts, or shared notes. Do not set another person's name/email as the author for work you performed.

Check the current commit identity:
```bash
git config user.name
git config user.email
```

Check GitHub CLI authentication, if installed:
```bash
gh auth status
```

## 8. Recommended collaboration evidence
Use GitHub Issues for task assignment, milestones for progress tracking, and pull requests for review. Record actual implementation, testing, review, and documentation contributions accurately.

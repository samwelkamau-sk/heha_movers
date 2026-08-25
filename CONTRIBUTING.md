# Contributing to SmartMove

## Git Workflow

We use a **feature branch workflow** with pull requests. All code changes should go through a PR.

### Branch Naming

| Type | Pattern | Example |
|------|---------|---------|
| Feature | `feature/<name>` | `feature/movers`, `feature/quote-estimator` |
| Bug fix | `fix/<name>` | `fix/login-redirect` |
| Chore | `chore/<name>` | `chore/update-deps` |
| Hotfix | `hotfix/<name>` | `hotfix/auth-bypass` |

### Workflow

```bash
# 1. Start from the latest main
git checkout main
git pull origin main

# 2. Create a feature branch
git checkout -b feature/my-feature

# 3. Make changes and commit
git add .
git commit -m "feat: add something useful"

# 4. Keep your branch updated
git fetch origin
git rebase origin/main

# 5. Push and open a PR
git push -u origin feature/my-feature
```

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — new feature
- `fix:` — bug fix
- `docs:` — documentation changes
- `chore:` — build, tooling, or maintenance
- `refactor:` — code change that neither fixes a bug nor adds a feature
- `test:` — adding or updating tests

### Pull Requests

- Target the `main` branch.
- Fill out the PR template.
- Keep PRs focused — one feature or fix per PR.
- Ensure the build and tests pass before requesting review.

### Current Active Branches

- `feature/movers` — Mover/fleet management endpoints and models
- `feature/quote-estimator` — Quote estimator, inventory, maps routing

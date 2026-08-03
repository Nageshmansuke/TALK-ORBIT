# CI/CD Guide

## Continuous Integration

The CI workflow runs on pushes and pull requests:
- Installs dependencies
- Lints the client
- Builds the client
- Runs the server test suite
- Builds both Docker images

## Continuous Deployment

The CD workflow runs on pushes to `main`:
- Opens an SSH session to the VPS
- Pulls the latest code
- Rebuilds the Compose stack
- Checks the health endpoint
- Rolls back to the previous SHA if the health check fails

## Required GitHub secrets

- `VPS_HOST`
- `VPS_PORT`
- `VPS_USER`
- `VPS_SSH_KEY`
- `VPS_DEPLOY_PATH`
- `REPO_URL`

## Operational notes

- Keep the deploy target restricted to a single VPS or deploy group.
- Protect the `main` branch with required checks if possible.
- Rotate SSH keys and secrets periodically.

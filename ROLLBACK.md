# Rollback Strategy

## When to roll back

Rollback when a deployment fails health checks or a release introduces breaking behavior.

## Compose-based rollback

1. Keep the previous deployment SHA in `.deploy-sha`.
2. Reset the repository to the previous SHA.
3. Rebuild and restart the Compose stack.
4. Verify the health endpoint before marking the rollback as complete.

## GitHub Actions CD flow

The CD workflow should:
- Pull the latest `main`
- Restart the Compose stack
- Check `/api/health`
- Restore the previous SHA if the health check fails

## Manual rollback

```bash
git rev-parse HEAD
cat .deploy-sha
git reset --hard <previous-sha>
docker compose up -d --build --remove-orphans
curl -fsS http://localhost:8080/api/health
```

## Notes

- Roll back application code first.
- Do not delete persistent MongoDB or upload volumes unless you intend to lose data.

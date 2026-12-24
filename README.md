# TalkOrbit

TalkOrbit is a production-oriented full-stack chat application with direct messages, channels, uploads, presence, notifications, and WebRTC calling.

## What’s in the repository

- [client](client) - React + Vite frontend
- [server](server) - Express + Socket.IO + MongoDB backend
- [.github](.github) - CI/CD workflows and issue templates
- [docker-compose.yml](docker-compose.yml) - local and VPS deployment stack
- [DEPLOYMENT.md](DEPLOYMENT.md) - deployment guide
- [CI-CD.md](CI-CD.md) - CI/CD overview
- [ROLLBACK.md](ROLLBACK.md) - rollback strategy
- [MONITORING.md](MONITORING.md) - monitoring notes
- [ENVIRONMENT.md](ENVIRONMENT.md) - environment variable reference

## Quick start

1. Create a `.env` file with the variables listed in [ENVIRONMENT.md](ENVIRONMENT.md).
2. Install dependencies in `client` and `server`.
3. Start MongoDB or use Docker Compose.
4. Run the backend and frontend in development, or use `docker compose up -d --build`.

## Production notes

- The backend exposes `/api/health` for smoke checks.
- The client and server are Dockerized.
- GitHub Actions includes CI and CD workflows.
- Secrets must live in GitHub Actions secrets or `.env` files that are not committed.

## Documentation

- [README](README.md)
- [Deployment](DEPLOYMENT.md)
- [CI/CD](CI-CD.md)
- [Rollback](ROLLBACK.md)
- [Monitoring](MONITORING.md)
- [Environment Variables](ENVIRONMENT.md)
- [Contributing](CONTRIBUTING.md)
- [Security](SECURITY.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)

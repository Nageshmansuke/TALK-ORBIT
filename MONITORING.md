# Monitoring Guide

## Health endpoint

- `GET /api/health`

## Logs

- Use `docker compose logs -f server`
- Use `docker compose logs -f client`
- Use `docker compose logs -f mongo`

## Error tracking

The application currently logs backend errors to the server console. For production use, consider forwarding logs to:
- Loki
- Grafana Cloud
- Sentry

## Resource checks

Monitor:
- CPU usage
- Memory usage
- Disk usage for the upload volume
- MongoDB storage growth

## Recommended stack

If you want dashboards, add:
- Prometheus for metrics
- Grafana for dashboards
- Node exporter for host metrics
- cAdvisor for container metrics

## Operational checks

- Verify the health endpoint after every deploy
- Watch for repeated auth failures
- Track WebSocket disconnects
- Monitor upload volume growth

# Environment Variables

## Client

- `VITE_SERVER_URL`: Base URL used by the browser client for API and Socket.IO requests. In production this may be blank when the client and API are served behind the same reverse proxy.

## Server

- `PORT`: Express port
- `NODE_ENV`: Runtime mode
- `ORIGIN`: Allowed browser origin for CORS
- `DATABASE_URL`: MongoDB connection string
- `JWT_KEY`: Access token signing secret
- `JWT_REFRESH_KEY`: Refresh token signing secret

## Production notes

- Keep secrets out of version control.
- Use a long random value for `JWT_KEY` and `JWT_REFRESH_KEY`.
- Set `ORIGIN` to the exact production frontend origin.
- If you use a domain with HTTPS, ensure cookie security settings remain enabled.

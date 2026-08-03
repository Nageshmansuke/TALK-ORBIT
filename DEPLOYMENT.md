# Deployment Guide

## Overview

TalkOrbit is deployed with Docker Compose:
- Client: Nginx serving the built React app on port 8080
- Server: Express API and Socket.IO on port 8747
- MongoDB: persistent database volume

## Prerequisites

- Docker Engine
- Docker Compose plugin
- Git
- Optional: Nginx and Let’s Encrypt on the VPS host
- Optional: domain name for HTTPS

## Environment variables

Create production values for:
- `PORT`
- `NODE_ENV`
- `ORIGIN`
- `DATABASE_URL`
- `JWT_KEY`
- `JWT_REFRESH_KEY`
- `VITE_SERVER_URL`

## Docker deployment

1. Clone the repository on the VPS.
2. Create a production `.env` file in the repo root.
3. Run `docker compose up -d --build`.
4. Confirm health checks:
   - `http://<host>:8080/`
   - `http://<host>:8747/api/health`

## Nginx reverse proxy

If you terminate TLS on the host Nginx instance, proxy:
- `/` to the client container on port 8080
- `/api/` to the server container on port 8747
- `/socket.io/` to the server container on port 8747
- `/uploads/` to the server container on port 8747

## SSL

Use Let’s Encrypt for HTTPS when a public domain is available. Ensure:
- Port 80 is reachable for certificate issuance and renewal
- Port 443 is open for HTTPS traffic
- Cookies are served over secure transport in production

## Reboot behavior

The Compose configuration uses `restart: unless-stopped`, so containers come back after a VPS reboot when Docker starts again.

## Validation

After deployment:
- Check the client homepage
- Check `/api/health`
- Log in and verify Socket.IO messaging
- Upload a file and confirm it is served from `/uploads/`

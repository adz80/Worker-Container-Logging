# Worker Container Logging

Cloudflare Worker with 20 container instances that log continuously, demonstrating real-time observability and round-robin load distribution.

## Quick Start

[![Deploy to Cloudflare Workers](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/YOUR_USERNAME/worker-container-logging)

```bash
# Install dependencies
npm install

# Deploy
npm run deploy

# Test all 20 containers
./test-containers.sh

# View logs
npm run logs
```

**Note:** Update the `WORKER_URL` in `test-containers.sh` with your deployed worker URL.

## What It Does

- **20 container instances** with round-robin load balancing
- Each container logs heartbeat messages every 10ms
- Unique Durable Object ID tracking per container
- Real-time log streaming via dashboard or CLI

## Project Structure

```
├── src/
│   ├── index.ts          # Worker with round-robin routing
│   └── container.ts      # Container class
├── container-app/
│   ├── Dockerfile        # Node.js container
│   └── app.js           # Container app with logging
└── wrangler.jsonc       # Config: 20 containers + observability
```

## Commands

```bash
npm run dev              # Local development
npm run deploy           # Deploy to Cloudflare
npm run logs             # Stream logs
npm run logs-json        # Stream logs (JSON format)
```

## How It Works

1. HTTP request hits the Worker
2. Worker routes to next container (logger-0 through logger-19)
3. Container logs heartbeat with its Durable Object ID
4. Logs stream in real-time to dashboard/CLI

## Configuration

**Worker** (`wrangler.jsonc`):
- 20 container instances
- Full observability enabled
- SQLite-backed Durable Objects

**Container** (`container-app/app.js`):
- Node.js 22 Alpine
- HTTP health endpoint at `/health`
- Logs every 10ms with Durable Object ID
- Graceful shutdown handling

## Architecture

```
┌─────────────────┐
│  HTTP Request   │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────┐
│   Cloudflare Worker             │
│   (Round-Robin Distribution)    │
└────────┬────────────────────────┘
         │
         ├──► logger-0  (Durable Object ID: abc123...)
         ├──► logger-1  (Durable Object ID: def456...)
         ├──► logger-2  (Durable Object ID: ghi789...)
         │     ...
         └──► logger-19 (Durable Object ID: xyz999...)
              │
              ▼
         Container Instances
         (Node.js + HTTP Server)
         Logging every 10ms
```

---
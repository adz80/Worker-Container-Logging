#!/bin/bash

# Test script to trigger all 20 containers
WORKER_URL="https://worker-container-logging.adamboyce-home.workers.dev/health"
NUM_REQUESTS=20

echo "Sending $NUM_REQUESTS requests to trigger all containers..."
echo "URL: $WORKER_URL"
echo ""

for i in $(seq 1 $NUM_REQUESTS); do
  echo "Request $i..."
  curl -s "$WORKER_URL" > /dev/null
  sleep 0.5
done

echo ""
echo "✅ Sent $NUM_REQUESTS requests"
echo ""
echo "Now check the logs with: npm run logs"
echo "Or list containers with: npx wrangler containers list"

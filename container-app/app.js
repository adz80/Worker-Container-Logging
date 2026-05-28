const http = require('http');
const process = require('process');

let logCounter = 0;
let isShuttingDown = false;
const durableObjectId = process.env.CLOUDFLARE_DURABLE_OBJECT_ID || 'unknown';

// Simple log function that outputs to stdout
function logMessage() {
    logCounter++;
    const timestamp = new Date().toISOString();
    
    // Structured JSON logging for Cloudflare observability
    console.log(JSON.stringify({
        message: `Container heartbeat`,
        level: "DEBUG",
        logNumber: logCounter,
        timestamp: timestamp,
        status: 'healthy',
        durableObjectId: durableObjectId
    }));
}

// Start logging immediately and then every 3 seconds
logMessage();
const loggingInterval = setInterval(logMessage, 10);

// Basic HTTP server for health checks and container communication
const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      status: 'healthy', 
      uptime: process.uptime(),
      logCount: logCounter,
      timestamp: new Date().toISOString()
    }));
  } else {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end(`Container is running and has logged ${logCounter} messages`);
  }
});

// Start server on port 8080
const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  console.log(JSON.stringify({
    message: 'Container app started',
    port: PORT,
    event: 'startup',
    durableObjectId: durableObjectId
  }));
  console.log(JSON.stringify({
    message: 'Beginning periodic logging',
    interval: '3 seconds',
    event: 'startup',
    durableObjectId: durableObjectId
  }));
});

// Graceful shutdown handling
function gracefulShutdown(signal) {
  console.log(JSON.stringify({
    message: 'Received shutdown signal',
    signal: signal,
    event: 'shutdown',
    durableObjectId: durableObjectId
  }));
  isShuttingDown = true;
  
  clearInterval(loggingInterval);
  console.log(JSON.stringify({
    message: 'Stopped periodic logging',
    totalLogs: logCounter,
    event: 'shutdown',
    durableObjectId: durableObjectId
  }));
  
  server.close(() => {
    console.log(JSON.stringify({
      message: 'HTTP server closed',
      event: 'shutdown',
      durableObjectId: durableObjectId
    }));
    console.log(JSON.stringify({
      message: 'Container shutting down gracefully',
      event: 'shutdown',
      durableObjectId: durableObjectId
    }));
    process.exit(0);
  });
  
  // Force exit after 15 seconds if graceful shutdown fails
  setTimeout(() => {
    console.log(JSON.stringify({
      message: 'Force shutdown after timeout',
      timeout: '15 seconds',
      event: 'shutdown',
      durableObjectId: durableObjectId
    }));
    process.exit(1);
  }, 15000);
}

// Handle termination signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.log(`Uncaught exception: ${error.message}`);
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});
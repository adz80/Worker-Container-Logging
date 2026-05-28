import { Container } from '@cloudflare/containers';

export class LoggingContainer extends Container {
  // Configure default port for the container
  defaultPort = 8080;
  
  // After 10 minutes of no activity, shutdown the container
  sleepAfter = '10m';
  
  // Lifecycle hook: called when container starts successfully
  override onStart() {
    const timestamp = new Date().toISOString();
    console.log(`Docker container started successfully at ${timestamp}`);
  }
  
  // Lifecycle hook: called when container shuts down
  override onStop() {
    const timestamp = new Date().toISOString();
    console.log(`Docker container shutting down at ${timestamp}`);
  }
  
  // Lifecycle hook: called when container encounters an error
  override onError(error: unknown) {
    console.error('Docker container error:', error);
  }
}
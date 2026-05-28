import { LoggingContainer } from './container';

interface Environment {
  LOGGING_CONTAINER: DurableObjectNamespace;
}

export { LoggingContainer };

let roundRobinCounter = 0;

export default {
  async fetch(request: Request, env: Environment): Promise<Response> {
    const timestamp = new Date().toISOString();
    console.log(`Worker invoked at ${timestamp}`);
    
    // Round-robin distribution across 20 container instances
    const containerIndex = roundRobinCounter % 20;
    roundRobinCounter++;
    
    const containerName = `logger-${containerIndex}`;
    
    console.log(`Routing to container ${containerName} (round-robin index: ${containerIndex}) at ${timestamp}`);
    
    const container = env.LOGGING_CONTAINER.getByName(containerName);
    
    console.log(`Forwarding request to container at ${timestamp}`);
    
    const containerResponse = await container.fetch(request);
    
    console.log(`Container response received at ${new Date().toISOString()}`);
    
    return containerResponse;
  }
};
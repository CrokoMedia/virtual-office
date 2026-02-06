import { EventEmitter } from 'events';
import * as fs from 'fs';
import * as path from 'path';

/**
 * AIOS Event types that we subscribe to
 */
export type AIOSEventType =
  | 'agent_activated'
  | 'agent_deactivated'
  | 'task_started'
  | 'task_completed'
  | 'tool_call'
  | 'file_operation';

/**
 * Normalized AIOS event structure
 */
export interface AIOSEvent {
  type: AIOSEventType;
  agent_id: string;
  project_id: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

/**
 * AIOS instance configuration
 */
export interface AIOSInstance {
  id: string;
  connection_string: string;
  type: 'local' | 'remote';
}

/**
 * Retry configuration for reconnection logic
 */
export interface RetryConfig {
  maxRetries: number;
  initialDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}

const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 5,
  initialDelay: 1000, // 1 second
  maxDelay: 30000, // 30 seconds
  backoffMultiplier: 2,
};

/**
 * AIOS Connector - Discovers and connects to AIOS instances
 * Emits normalized events: 'aios_event', 'connected', 'disconnected', 'error'
 */
export class AIOSConnector extends EventEmitter {
  private instances: AIOSInstance[] = [];
  private retryConfig: RetryConfig;
  private retryAttempts: Map<string, number> = new Map();
  private retryTimeouts: Map<string, NodeJS.Timeout> = new Map();
  private isConnected: boolean = false;

  constructor(retryConfig: Partial<RetryConfig> = {}) {
    super();
    this.retryConfig = { ...DEFAULT_RETRY_CONFIG, ...retryConfig };
  }

  /**
   * Discover AIOS instances from environment variable or config file
   */
  public async discoverInstances(): Promise<AIOSInstance[]> {
    // Try environment variable first
    if (process.env.AIOS_INSTANCES) {
      try {
        this.instances = JSON.parse(process.env.AIOS_INSTANCES);
        console.log(`📡 Discovered ${this.instances.length} AIOS instances from env var`);
        return this.instances;
      } catch (error) {
        console.error('Failed to parse AIOS_INSTANCES env var:', error);
      }
    }

    // Fallback to config file
    const configPath = path.join(process.cwd(), 'config', 'aios-instances.json');
    if (fs.existsSync(configPath)) {
      try {
        const configContent = fs.readFileSync(configPath, 'utf-8');
        this.instances = JSON.parse(configContent);
        console.log(`📡 Discovered ${this.instances.length} AIOS instances from config file`);
        return this.instances;
      } catch (error) {
        console.error('Failed to read AIOS instances config:', error);
      }
    }

    // Default: empty array (no AIOS instances configured)
    console.warn('⚠️  No AIOS instances configured. Set AIOS_INSTANCES env var or create config/aios-instances.json');
    this.instances = [];
    return this.instances;
  }

  /**
   * Connect to all discovered AIOS instances
   */
  public async connect(): Promise<void> {
    if (this.instances.length === 0) {
      await this.discoverInstances();
    }

    if (this.instances.length === 0) {
      console.log('No AIOS instances to connect to');
      return;
    }

    console.log(`Connecting to ${this.instances.length} AIOS instance(s)...`);

    for (const instance of this.instances) {
      await this.connectToInstance(instance);
    }
  }

  /**
   * Connect to a specific AIOS instance
   */
  private async connectToInstance(instance: AIOSInstance): Promise<void> {
    try {
      console.log(`Attempting to connect to AIOS instance: ${instance.id}`);

      // TODO: Actual connection logic here
      // For MVP, we simulate connection success
      // In production, this would establish IPC or WebSocket connection

      this.isConnected = true;
      this.retryAttempts.delete(instance.id);
      this.emit('connected', instance);
      console.log(`✅ Connected to AIOS instance: ${instance.id}`);

      // Subscribe to AIOS events
      this.subscribeToEvents(instance);
    } catch (error) {
      console.error(`Failed to connect to AIOS instance ${instance.id}:`, error);
      this.emit('error', { instance, error });
      this.scheduleReconnect(instance);
    }
  }

  /**
   * Subscribe to AIOS events from an instance
   */
  private subscribeToEvents(instance: AIOSInstance): void {
    // TODO: Actual event subscription logic
    // For MVP, we'll simulate event subscription
    console.log(`📡 Subscribed to events from AIOS instance: ${instance.id}`);

    // In production, this would:
    // 1. Subscribe to agent_activated, agent_deactivated
    // 2. Subscribe to task_started, task_completed
    // 3. Subscribe to tool_call, file_operation
    // 4. Parse and normalize events
    // 5. Emit 'aios_event' with normalized structure
  }

  /**
   * Schedule reconnection with exponential backoff
   */
  private scheduleReconnect(instance: AIOSInstance): void {
    const attempts = this.retryAttempts.get(instance.id) || 0;

    if (attempts >= this.retryConfig.maxRetries) {
      console.error(`❌ Max retry attempts reached for AIOS instance: ${instance.id}`);
      this.emit('max_retries_reached', instance);
      return;
    }

    const delay = Math.min(
      this.retryConfig.initialDelay * Math.pow(this.retryConfig.backoffMultiplier, attempts),
      this.retryConfig.maxDelay
    );

    console.log(`Scheduling reconnect for ${instance.id} in ${delay}ms (attempt ${attempts + 1}/${this.retryConfig.maxRetries})`);

    const timeout = setTimeout(() => {
      this.retryAttempts.set(instance.id, attempts + 1);
      this.connectToInstance(instance);
    }, delay);

    this.retryTimeouts.set(instance.id, timeout);
  }

  /**
   * Disconnect from all AIOS instances
   */
  public disconnect(): void {
    console.log('Disconnecting from all AIOS instances...');

    // Clear all retry timeouts
    for (const timeout of this.retryTimeouts.values()) {
      clearTimeout(timeout);
    }
    this.retryTimeouts.clear();
    this.retryAttempts.clear();

    this.isConnected = false;
    this.emit('disconnected');
    console.log('Disconnected from all AIOS instances');
  }

  /**
   * Check if connector is connected to any AIOS instance
   */
  public getConnectionStatus(): boolean {
    return this.isConnected;
  }

  /**
   * Get list of configured instances
   */
  public getInstances(): AIOSInstance[] {
    return this.instances;
  }

  /**
   * Simulate an AIOS event (for testing/demo purposes)
   */
  public simulateEvent(event: AIOSEvent): void {
    this.emit('aios_event', event);
  }
}

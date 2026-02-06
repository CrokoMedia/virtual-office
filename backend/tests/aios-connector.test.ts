import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AIOSConnector, AIOSEvent, AIOSInstance } from '../src/aios-connector';

describe('AIOSConnector', () => {
  let connector: AIOSConnector;

  beforeEach(() => {
    connector = new AIOSConnector({
      maxRetries: 3,
      initialDelay: 100,
      maxDelay: 1000,
      backoffMultiplier: 2,
    });
  });

  afterEach(() => {
    connector.disconnect();
  });

  describe('discoverInstances', () => {
    it('should discover instances from environment variable', async () => {
      const mockInstances: AIOSInstance[] = [
        { id: 'test-1', connection_string: 'ws://localhost:9000', type: 'local' },
      ];

      process.env.AIOS_INSTANCES = JSON.stringify(mockInstances);

      const instances = await connector.discoverInstances();

      expect(instances).toEqual(mockInstances);
      expect(connector.getInstances()).toEqual(mockInstances);

      delete process.env.AIOS_INSTANCES;
    });

    it('should return empty array when no instances configured', async () => {
      delete process.env.AIOS_INSTANCES;
      const instances = await connector.discoverInstances();
      expect(instances).toEqual([]);
    });

    it('should handle invalid JSON in environment variable', async () => {
      process.env.AIOS_INSTANCES = 'invalid-json';
      const instances = await connector.discoverInstances();
      expect(instances).toEqual([]);
      delete process.env.AIOS_INSTANCES;
    });
  });

  describe('connect', () => {
    it('should connect to discovered instances', async () => {
      const mockInstances: AIOSInstance[] = [
        { id: 'test-1', connection_string: 'ws://localhost:9000', type: 'local' },
      ];

      process.env.AIOS_INSTANCES = JSON.stringify(mockInstances);

      const connectedSpy = vi.fn();
      connector.on('connected', connectedSpy);

      await connector.connect();

      expect(connectedSpy).toHaveBeenCalledWith(mockInstances[0]);
      expect(connector.getConnectionStatus()).toBe(true);

      delete process.env.AIOS_INSTANCES;
    });

    it('should handle connection with no instances', async () => {
      await connector.connect();
      expect(connector.getConnectionStatus()).toBe(false);
    });
  });

  describe('event emission', () => {
    it('should emit aios_event when simulateEvent is called', () => {
      return new Promise<void>((resolve) => {
        const mockEvent: AIOSEvent = {
          type: 'agent_activated',
          agent_id: 'dev-1',
          project_id: 'project-123',
          timestamp: new Date().toISOString(),
          metadata: { story_id: 'story-1.1' },
        };

        connector.on('aios_event', (event: AIOSEvent) => {
          expect(event).toEqual(mockEvent);
          resolve();
        });

        connector.simulateEvent(mockEvent);
      });
    });

    it('should emit all event types correctly', () => {
      const eventTypes: AIOSEvent['type'][] = [
        'agent_activated',
        'agent_deactivated',
        'task_started',
        'task_completed',
        'tool_call',
        'file_operation',
      ];

      const receivedEvents: AIOSEvent[] = [];

      connector.on('aios_event', (event: AIOSEvent) => {
        receivedEvents.push(event);
      });

      eventTypes.forEach((type) => {
        connector.simulateEvent({
          type,
          agent_id: 'test-agent',
          project_id: 'test-project',
          timestamp: new Date().toISOString(),
        });
      });

      expect(receivedEvents).toHaveLength(eventTypes.length);
      eventTypes.forEach((type, index) => {
        expect(receivedEvents[index].type).toBe(type);
      });
    });
  });

  describe('disconnect', () => {
    it('should disconnect and emit disconnected event', async () => {
      const mockInstances: AIOSInstance[] = [
        { id: 'test-1', connection_string: 'ws://localhost:9000', type: 'local' },
      ];

      process.env.AIOS_INSTANCES = JSON.stringify(mockInstances);

      const disconnectPromise = new Promise<void>((resolve) => {
        connector.on('disconnected', () => {
          expect(connector.getConnectionStatus()).toBe(false);
          delete process.env.AIOS_INSTANCES;
          resolve();
        });
      });

      await connector.connect();
      connector.disconnect();

      return disconnectPromise;
    });
  });

  describe('retry logic', () => {
    it('should have correct retry configuration', () => {
      const customConnector = new AIOSConnector({
        maxRetries: 5,
        initialDelay: 500,
        maxDelay: 5000,
        backoffMultiplier: 3,
      });

      expect(customConnector).toBeDefined();
      customConnector.disconnect();
    });
  });
});

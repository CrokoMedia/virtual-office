import { io, Socket } from 'socket.io-client';
import type {
  AgentStatusUpdate,
  AgentActivityEvent,
  AIOSStatusEvent,
  InitialStateEvent,
} from '@virtual-office/shared';

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

export interface WebSocketClientCallbacks {
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Error) => void;
  onAgentStatusUpdate?: (data: AgentStatusUpdate) => void;
  onAgentActivity?: (data: AgentActivityEvent) => void;
  onAIOSStatus?: (data: AIOSStatusEvent) => void;
  onInitialState?: (data: InitialStateEvent) => void;
}

export class WebSocketClient {
  private socket: Socket | null = null;
  private callbacks: WebSocketClientCallbacks = {};
  private url: string;

  constructor(url: string = 'http://localhost:3001') {
    this.url = url;
  }

  connect(callbacks?: WebSocketClientCallbacks): void {
    if (callbacks) {
      this.callbacks = callbacks;
    }

    this.socket = io(this.url, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    // Connection events
    this.socket.on('connect', () => {
      console.log('✅ WebSocket connected');
      this.callbacks.onConnect?.();
    });

    this.socket.on('disconnect', () => {
      console.log('❌ WebSocket disconnected');
      this.callbacks.onDisconnect?.();
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      this.callbacks.onError?.(error);
    });

    // AIOS events
    this.socket.on('aios_status', (data: AIOSStatusEvent) => {
      this.callbacks.onAIOSStatus?.(data);
    });

    this.socket.on('initial_state', (data: InitialStateEvent) => {
      this.callbacks.onInitialState?.(data);
    });

    this.socket.on('agent_status_update', (data: AgentStatusUpdate) => {
      this.callbacks.onAgentStatusUpdate?.(data);
    });

    this.socket.on('agent_activity', (data: AgentActivityEvent) => {
      this.callbacks.onAgentActivity?.(data);
    });
  }

  subscribeToProject(projectId: string): void {
    if (!this.socket) {
      throw new Error('WebSocket not connected');
    }

    this.socket.emit('subscribe_project', { projectId });
  }

  unsubscribeFromProject(projectId: string): void {
    if (!this.socket) {
      throw new Error('WebSocket not connected');
    }

    this.socket.emit('unsubscribe_project', { projectId });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getConnectionStatus(): ConnectionStatus {
    if (!this.socket) {
      return 'disconnected';
    }

    if (this.socket.connected) {
      return 'connected';
    }

    return 'connecting';
  }
}

// Singleton instance
let wsClient: WebSocketClient | null = null;

export function getWebSocketClient(url?: string): WebSocketClient {
  if (!wsClient) {
    wsClient = new WebSocketClient(url);
  }
  return wsClient;
}

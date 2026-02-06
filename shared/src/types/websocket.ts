/**
 * WebSocket message types for Virtual Office real-time communication
 */

export interface AgentStatusUpdate {
  type: 'agent_status_update';
  agent_id: string;
  project_id: string;
  status: 'online' | 'offline';
  timestamp: string;
  metadata?: {
    current_task?: string;
    story_id?: string;
  };
}

export interface AgentActivityEvent {
  type: 'agent_activity';
  agent_id: string;
  project_id: string;
  activity_type: 'code' | 'command' | 'file_operation' | 'tool_call';
  content: string;
  timestamp: string;
  file_path?: string;
  metadata?: Record<string, unknown>;
}

export interface AIOSStatusEvent {
  type: 'aios_status';
  connected: boolean;
  instances: Array<{
    id: string;
    connection_string: string;
    type: 'local' | 'remote';
  }>;
}

export interface AIOSConnectedEvent {
  type: 'aios_connected';
  instance_id: string;
}

export interface AIOSDisconnectedEvent {
  type: 'aios_disconnected';
}

export interface AIOSConnectionFailedEvent {
  type: 'aios_connection_failed';
  instance_id: string;
}

export interface InitialStateEvent {
  type: 'initial_state';
  projectId: string;
  agents: Array<{
    id: string;
    name: string;
    role: string;
    status: 'online' | 'offline';
  }>;
  activities: AgentActivityEvent[];
}

/**
 * Union type of all server-to-client events
 */
export type ServerToClientEvent =
  | AgentStatusUpdate
  | AgentActivityEvent
  | AIOSStatusEvent
  | AIOSConnectedEvent
  | AIOSDisconnectedEvent
  | AIOSConnectionFailedEvent
  | InitialStateEvent;

/**
 * Client-to-server events
 */
export interface SubscribeProjectEvent {
  projectId: string;
}

export interface UnsubscribeProjectEvent {
  projectId: string;
}

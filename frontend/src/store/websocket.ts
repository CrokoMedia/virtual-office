import { create } from 'zustand';
import type { Agent, AgentStatus, AgentActivityEvent } from '@virtual-office/shared';
import type { ConnectionStatus } from '../services/websocket';

interface ActivityItem {
  id: string;
  agent_id: string;
  activity_type: 'code' | 'command' | 'file_operation' | 'tool_call';
  content: string;
  timestamp: Date;
  file_path?: string;
}

interface WebSocketState {
  // Connection state
  connectionStatus: ConnectionStatus;
  aiosConnected: boolean;
  error: Error | null;

  // Agents state
  agents: Record<string, Agent>;

  // Activities state (max 50 per agent for performance)
  activities: Record<string, ActivityItem[]>;

  // Current project
  currentProjectId: string | null;

  // Actions
  setConnectionStatus: (status: ConnectionStatus) => void;
  setError: (error: Error | null) => void;
  setAIOSConnected: (connected: boolean) => void;
  setCurrentProject: (projectId: string) => void;
  updateAgentStatus: (agentId: string, status: AgentStatus) => void;
  setAgents: (agents: Agent[]) => void;
  addActivity: (activity: AgentActivityEvent) => void;
  reset: () => void;
}

const INITIAL_AGENTS: Agent[] = [
  { id: 'dev-1', name: 'Dex', role: 'dev', status: 'offline' },
  { id: 'qa-1', name: 'Quinn', role: 'qa', status: 'offline' },
  { id: 'pm-1', name: 'Morgan', role: 'pm', status: 'offline' },
  { id: 'po-1', name: 'Pax', role: 'po', status: 'offline' },
  { id: 'sm-1', name: 'River', role: 'sm', status: 'offline' },
  { id: 'analyst-1', name: 'Atlas', role: 'analyst', status: 'offline' },
  { id: 'architect-1', name: 'Aria', role: 'architect', status: 'offline' },
  { id: 'devops-1', name: 'Gage', role: 'devops', status: 'offline' },
  { id: 'data-engineer-1', name: 'Dara', role: 'data-engineer', status: 'offline' },
  { id: 'ux-design-expert-1', name: 'Uma', role: 'ux-design-expert', status: 'offline' },
  { id: 'marketing-1', name: 'Marketing Squad', role: 'marketing', status: 'offline' },
];

const MAX_ACTIVITIES_PER_AGENT = 50;

export const useWebSocketStore = create<WebSocketState>((set) => ({
  // Initial state
  connectionStatus: 'disconnected',
  aiosConnected: false,
  error: null,
  agents: Object.fromEntries(INITIAL_AGENTS.map((agent) => [agent.id, agent])),
  activities: {},
  currentProjectId: null,

  // Actions
  setConnectionStatus: (status) => set({ connectionStatus: status }),

  setError: (error) => set({ error }),

  setAIOSConnected: (connected) => set({ aiosConnected: connected }),

  setCurrentProject: (projectId) => set({ currentProjectId: projectId }),

  updateAgentStatus: (agentId, status) =>
    set((state) => ({
      agents: {
        ...state.agents,
        [agentId]: {
          ...state.agents[agentId],
          status,
          lastActiveAt: status === 'online' ? new Date() : state.agents[agentId]?.lastActiveAt,
        },
      },
    })),

  setAgents: (agents) =>
    set({
      agents: Object.fromEntries(agents.map((agent) => [agent.id, agent])),
    }),

  addActivity: (activity) =>
    set((state) => {
      const agentActivities = state.activities[activity.agent_id] || [];
      const newActivity: ActivityItem = {
        id: `${activity.agent_id}-${Date.now()}-${Math.random()}`,
        agent_id: activity.agent_id,
        activity_type: activity.activity_type,
        content: activity.content,
        timestamp: new Date(activity.timestamp),
        file_path: activity.file_path,
      };

      // Keep only last MAX_ACTIVITIES_PER_AGENT for performance
      const updatedActivities = [...agentActivities, newActivity].slice(
        -MAX_ACTIVITIES_PER_AGENT
      );

      return {
        activities: {
          ...state.activities,
          [activity.agent_id]: updatedActivities,
        },
      };
    }),

  reset: () =>
    set({
      connectionStatus: 'disconnected',
      aiosConnected: false,
      error: null,
      agents: Object.fromEntries(INITIAL_AGENTS.map((agent) => [agent.id, agent])),
      activities: {},
      currentProjectId: null,
    }),
}));

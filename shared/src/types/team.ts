/**
 * Team collaboration types for Enterprise edition
 */

export interface TeamMetrics {
  totalAgentsActive: number;
  totalTasksCompletedToday: number;
  mostActiveAgents: AgentActivity[];
  teamProjects: ProjectSummary[];
}

export interface AgentActivity {
  agentId: string;
  agentName: string;
  activityCount: number;
  lastActive: Date | null;
}

export interface ProjectSummary {
  projectId: string;
  projectName: string;
  projectPath: string;
  agentsOnline: number;
  totalAgents: number;
  lastActivity: Date | null;
  tasksCompletedToday: number;
}

export interface TeamServerConfig {
  enabled: boolean;
  serverUrl: string | null;
  userId: string | null;
  teamId: string | null;
}

export const DEFAULT_TEAM_CONFIG: TeamServerConfig = {
  enabled: false,
  serverUrl: null,
  userId: null,
  teamId: null,
};

export type AgentRole =
  | 'dev'
  | 'qa'
  | 'devops'
  | 'data-engineer'
  | 'pm'
  | 'po'
  | 'sm'
  | 'analyst'
  | 'architect'
  | 'ux-design-expert'
  | 'marketing';

export type AgentStatus = 'online' | 'offline';

export interface Agent {
  id: string;
  name: string;
  role: AgentRole;
  status: AgentStatus;
  lastActiveAt?: Date;
}

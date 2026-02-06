import { describe, it, expect } from 'vitest';
import type { Agent, AgentRole, AgentStatus } from './agent';

describe('Agent Types', () => {
  it('should create a valid Agent object', () => {
    const agent: Agent = {
      id: 'dev-1',
      name: 'Dev Agent',
      role: 'dev' as AgentRole,
      status: 'online' as AgentStatus,
    };

    expect(agent.id).toBe('dev-1');
    expect(agent.name).toBe('Dev Agent');
    expect(agent.role).toBe('dev');
    expect(agent.status).toBe('online');
  });

  it('should allow all valid agent roles', () => {
    const roles: AgentRole[] = [
      'dev',
      'qa',
      'devops',
      'data-engineer',
      'pm',
      'po',
      'sm',
      'analyst',
      'architect',
      'ux-design-expert',
      'marketing',
    ];

    expect(roles).toHaveLength(11);
  });
});

import React from 'react';
import type { Agent, AgentRole } from '@virtual-office/shared';
import { MonitorDot, Armchair } from 'lucide-react';

interface AgentWorkspaceProps {
  agent: Agent;
}

// Agent role color mapping (from UX architecture)
const ROLE_COLORS: Record<AgentRole, string> = {
  dev: 'bg-agent-dev',
  qa: 'bg-agent-qa',
  pm: 'bg-agent-pm',
  po: 'bg-agent-po',
  sm: 'bg-agent-sm',
  analyst: 'bg-agent-analyst',
  architect: 'bg-agent-architect',
  devops: 'bg-agent-devops',
  'data-engineer': 'bg-agent-data-engineer',
  'ux-design-expert': 'bg-agent-ux',
  marketing: 'bg-agent-marketing',
};

// Agent role icons
const ROLE_ICONS: Record<AgentRole, string> = {
  dev: '💻',
  qa: '🧪',
  pm: '📋',
  po: '🎯',
  sm: '🌊',
  analyst: '📊',
  architect: '🏛️',
  devops: '⚙️',
  'data-engineer': '🗄️',
  'ux-design-expert': '🎨',
  marketing: '📢',
};

export const AgentWorkspace: React.FC<AgentWorkspaceProps> = ({ agent }) => {
  const isOnline = agent.status === 'online';
  const roleColor = ROLE_COLORS[agent.role];
  const roleIcon = ROLE_ICONS[agent.role];

  return (
    <div
      className="relative p-4 bg-surface-primary rounded-lg border border-surface-secondary hover:border-surface-tertiary transition-all duration-normal group"
      role="article"
      aria-label={`${agent.name} workspace - ${agent.status}`}
    >
      {/* Status Indicator */}
      <div className="absolute top-2 right-2">
        <div
          className={`w-3 h-3 rounded-full ${
            isOnline ? 'bg-status-online animate-pulse-slow' : 'bg-status-offline'
          }`}
          title={isOnline ? 'Online' : 'Offline'}
        />
      </div>

      {/* Agent Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className={`text-3xl ${roleColor} p-2 rounded-md`} aria-hidden="true">
          {roleIcon}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-text-primary truncate">{agent.name}</h3>
          <p className="text-sm text-text-secondary capitalize">{agent.role.replace('-', ' ')}</p>
        </div>
      </div>

      {/* Workspace Visual */}
      <div className="space-y-3">
        {/* Desk */}
        <div className="h-16 bg-surface-secondary rounded-md flex items-center justify-center relative overflow-hidden">
          {/* Monitor */}
          <div
            className={`absolute inset-2 rounded-sm flex items-center justify-center transition-all duration-slow ${
              isOnline ? `${roleColor} bg-opacity-20` : 'bg-surface-tertiary'
            }`}
          >
            <MonitorDot
              className={`w-8 h-8 ${isOnline ? 'text-text-primary' : 'text-text-disabled'}`}
            />
          </div>
        </div>

        {/* Chair */}
        <div className="flex justify-center">
          <div className="text-text-secondary">
            <Armchair className="w-6 h-6" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Hover Effect Border */}
      <div
        className={`absolute inset-0 rounded-lg pointer-events-none transition-all duration-normal ${
          isOnline ? `ring-2 ring-${roleColor} ring-opacity-0 group-hover:ring-opacity-50` : ''
        }`}
      />
    </div>
  );
};

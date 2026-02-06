import React from 'react';
import { AgentWorkspace } from './AgentWorkspace';
import { useWebSocketStore } from '../store/websocket';

export const OfficeView: React.FC = () => {
  const agents = useWebSocketStore((state) => state.agents);
  const agentList = Object.values(agents);

  return (
    <main className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Virtual Office</h1>
          <p className="text-text-secondary">
            AIOS Agent Workspace - {agentList.filter((a) => a.status === 'online').length} /{' '}
            {agentList.length} agents online
          </p>
        </header>

        {/* Agent Grid */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          role="region"
          aria-label="Agent workspace grid"
        >
          {agentList.map((agent) => (
            <AgentWorkspace key={agent.id} agent={agent} />
          ))}
        </div>
      </div>
    </main>
  );
};

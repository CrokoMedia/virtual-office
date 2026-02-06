import React, { useState } from 'react';
import { AgentWorkspace } from './AgentWorkspace';
import { AgentDetailPanel } from './AgentDetailPanel';
import { useWebSocketStore } from '../store/websocket';
import type { Agent } from '@virtual-office/shared';

export const OfficeView: React.FC = () => {
  const agents = useWebSocketStore((state) => state.agents);
  const activities = useWebSocketStore((state) => state.activities);
  const agentList = Object.values(agents);

  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const handleAgentClick = (agent: Agent) => {
    setSelectedAgent(agent);
    setIsPanelOpen(true);
  };

  const handleClosePanel = () => {
    setIsPanelOpen(false);
  };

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
            <AgentWorkspace
              key={agent.id}
              agent={agent}
              onClick={() => handleAgentClick(agent)}
            />
          ))}
        </div>
      </div>

      {/* Agent Detail Panel */}
      <AgentDetailPanel
        agent={selectedAgent}
        activities={selectedAgent ? activities[selectedAgent.id] || [] : []}
        isOpen={isPanelOpen}
        onClose={handleClosePanel}
      />
    </main>
  );
};

import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon } from 'lucide-react';
import { AgentWorkspace } from './AgentWorkspace';
import { AgentDetailPanel } from './AgentDetailPanel';
import { Settings } from './Settings';
import { ProjectSwitcher } from './ProjectSwitcher';
import { useWebSocketStore } from '../store/websocket';
import { useProjectStore } from '../store/projects';
import type { Agent } from '@virtual-office/shared';

export const OfficeView: React.FC = () => {
  const agents = useWebSocketStore((state) => state.agents);
  const activities = useWebSocketStore((state) => state.activities);
  const setCurrentProject = useWebSocketStore((state) => state.setCurrentProject);
  const agentList = Object.values(agents);

  const { projects, activeProjectId } = useProjectStore();
  const activeProject = projects.find((p) => p.id === activeProjectId);

  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Sync activeProjectId with WebSocket store
  useEffect(() => {
    if (activeProjectId) {
      setCurrentProject(activeProjectId);
    }
  }, [activeProjectId, setCurrentProject]);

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
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-text-primary mb-2">Virtual Office</h1>
              {activeProject && (
                <div className="text-sm text-text-secondary mb-1">
                  📁 <span className="font-semibold">{activeProject.name}</span>
                </div>
              )}
              <p className="text-text-secondary">
                AIOS Agent Workspace - {agentList.filter((a) => a.status === 'online').length} /{' '}
                {agentList.length} agents online
              </p>
            </div>
            <div className="flex items-center gap-3">
              <ProjectSwitcher />
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="p-2 rounded-md bg-surface-secondary hover:bg-surface-tertiary transition-colors"
                title="Settings"
                aria-label="Open settings"
              >
                <SettingsIcon className="w-5 h-5 text-text-secondary" />
              </button>
            </div>
          </div>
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

      {/* Settings Modal */}
      <Settings isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </main>
  );
};

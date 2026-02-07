import React, { useMemo } from 'react';
import { Users, TrendingUp, Zap, FolderOpen, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { useProjectStore } from '../store/projects';
import { useWebSocketStore } from '../store/websocket';
import { useLicenseStore } from '../store/license';
import { teamService } from '../services/teamService';
import { FeatureGate } from './FeatureGate';

export const TeamView: React.FC = () => {
  const { projects } = useProjectStore();
  const { activitiesByProject } = useWebSocketStore();
  const tier = useLicenseStore((state) => state.tier);

  // Aggregate team metrics
  const teamMetrics = useMemo(() => {
    return teamService.aggregateMetrics(projects, activitiesByProject);
  }, [projects, activitiesByProject]);

  const isTeamServerEnabled = teamService.isTeamServerEnabled();

  return (
    <FeatureGate
      feature="teamViews"
      featureName="Team Collaboration View"
      featureDescription="Monitor your team's productivity and agent activity across all projects."
    >
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-text-primary flex items-center gap-2">
              <Users className="w-6 h-6 text-blue-500" />
              Team Overview
            </h2>
            <p className="text-sm text-text-secondary mt-1">
              {tier === 'enterprise' ? 'Enterprise Team View' : 'Your Projects'}
            </p>
          </div>

          {!isTeamServerEnabled && (
            <div className="text-xs text-text-tertiary">Single-User Mode</div>
          )}
        </div>

        {/* Aggregated Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Total Agents Active */}
          <div className="bg-surface-secondary border border-surface-tertiary rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-5 h-5 text-green-500" />
              <h3 className="text-sm font-semibold text-text-secondary">Active Agents</h3>
            </div>
            <div className="text-3xl font-bold text-text-primary">
              {teamMetrics.totalAgentsActive}
            </div>
          </div>

          {/* Tasks Completed Today */}
          <div className="bg-surface-secondary border border-surface-tertiary rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-5 h-5 text-blue-500" />
              <h3 className="text-sm font-semibold text-text-secondary">Tasks Today</h3>
            </div>
            <div className="text-3xl font-bold text-text-primary">
              {teamMetrics.totalTasksCompletedToday}
            </div>
          </div>

          {/* Total Projects */}
          <div className="bg-surface-secondary border border-surface-tertiary rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <FolderOpen className="w-5 h-5 text-purple-500" />
              <h3 className="text-sm font-semibold text-text-secondary">Projects</h3>
            </div>
            <div className="text-3xl font-bold text-text-primary">
              {teamMetrics.teamProjects.length}
            </div>
          </div>
        </div>

        {/* Most Active Agents */}
        {teamMetrics.mostActiveAgents.length > 0 && (
          <section>
            <h3 className="text-lg font-semibold text-text-primary mb-3 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-orange-500" />
              Most Active Agents
            </h3>
            <div className="bg-surface-secondary border border-surface-tertiary rounded-lg overflow-hidden">
              {teamMetrics.mostActiveAgents.map((agent, index) => (
                <div
                  key={agent.agentId}
                  className="flex items-center justify-between px-4 py-3 border-b border-surface-tertiary last:border-b-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-sm font-semibold text-text-tertiary">#{index + 1}</div>
                    <div>
                      <div className="text-sm font-medium text-text-primary">{agent.agentName}</div>
                      {agent.lastActive && (
                        <div className="text-xs text-text-tertiary">
                          Last active: {new Date(agent.lastActive).toLocaleTimeString()}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-sm text-text-secondary">{agent.activityCount} activities</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Team Projects List */}
        <section>
          <h3 className="text-lg font-semibold text-text-primary mb-3">Team Projects</h3>
          <div className="space-y-2">
            {teamMetrics.teamProjects.length === 0 ? (
              <div className="text-center py-8 text-text-tertiary">
                <FolderOpen className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No projects found</p>
              </div>
            ) : (
              teamMetrics.teamProjects.map((project) => (
                <div
                  key={project.projectId}
                  className="bg-surface-secondary border border-surface-tertiary rounded-lg p-4 hover:bg-surface-tertiary transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 overflow-hidden">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-semibold text-text-primary truncate">
                          {project.projectName}
                        </h4>
                        {project.agentsOnline > 0 && (
                          <span className="w-2 h-2 bg-green-500 rounded-full" />
                        )}
                      </div>
                      <p className="text-xs text-text-tertiary font-mono truncate mb-2">
                        {project.projectPath}
                      </p>

                      <div className="flex items-center gap-4 text-xs text-text-secondary">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {project.agentsOnline}/{project.totalAgents} online
                        </span>
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          {project.tasksCompletedToday} tasks today
                        </span>
                        {project.lastActivity && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(project.lastActivity).toLocaleTimeString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Team Server Upgrade Prompt (Single-User Mode) */}
        {!isTeamServerEnabled && (
          <div className="bg-blue-500 bg-opacity-10 border-2 border-blue-500 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-text-primary mb-1">
                  Enable Team Collaboration
                </h4>
                <p className="text-xs text-text-secondary mb-3">
                  Connect to a team server to see real-time activity from your entire team. Currently
                  showing only your local projects.
                </p>
                <a
                  href="https://virtualoffice.dev/team-collaboration"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-blue-500 hover:underline font-semibold"
                >
                  Learn about Team Collaboration
                  <TrendingUp className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </FeatureGate>
  );
};

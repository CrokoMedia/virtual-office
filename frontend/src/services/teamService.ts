import type { TeamMetrics, AgentActivity, ProjectSummary } from '@virtual-office/shared';
import type { Project } from '@virtual-office/shared';
import type { ActivityItem } from '../store/websocket';

/**
 * Team Service - MVP Single-User Implementation
 *
 * Aggregates metrics from user's own projects.
 * Future: Will integrate with team server for multi-user collaboration.
 */
class TeamService {
  /**
   * Aggregate team metrics from user's projects
   * @param projects User's projects
   * @param activitiesByProject Activities grouped by project
   */
  aggregateMetrics(
    projects: Project[],
    activitiesByProject: Record<string, Record<string, ActivityItem[]>>
  ): TeamMetrics {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Aggregate agent activities across all projects
    const agentActivityMap = new Map<string, AgentActivity>();
    let totalTasksCompletedToday = 0;

    const projectSummaries: ProjectSummary[] = projects
      .filter((p) => !p.isArchived)
      .map((project) => {
        const projectActivities = activitiesByProject[project.id] || {};

        let agentsOnline = 0;
        let lastActivity: Date | null = null;
        let projectTasksToday = 0;

        // Process each agent's activities for this project
        Object.entries(projectActivities).forEach(([agentId, activities]) => {
          if (activities.length > 0) {
            agentsOnline++;

            // Track agent activity globally
            const agentName = agentId; // Extract agent name from ID if needed
            const existingAgent = agentActivityMap.get(agentId);

            if (existingAgent) {
              existingAgent.activityCount += activities.length;
            } else {
              agentActivityMap.set(agentId, {
                agentId,
                agentName,
                activityCount: activities.length,
                lastActive: activities[activities.length - 1]?.timestamp || null,
              });
            }

            // Get last activity timestamp
            const latestActivity = activities[activities.length - 1];
            if (latestActivity) {
              const activityDate = new Date(latestActivity.timestamp);
              if (!lastActivity || activityDate > lastActivity) {
                lastActivity = activityDate;
              }

              // Count tasks completed today
              const tasksToday = activities.filter((a) => {
                const aDate = new Date(a.timestamp);
                return aDate >= startOfToday && a.activity === 'task_completed';
              }).length;

              projectTasksToday += tasksToday;
            }
          }
        });

        totalTasksCompletedToday += projectTasksToday;

        return {
          projectId: project.id,
          projectName: project.name,
          projectPath: project.path,
          agentsOnline,
          totalAgents: Object.keys(projectActivities).length,
          lastActivity,
          tasksCompletedToday: projectTasksToday,
        };
      });

    // Get most active agents (top 5)
    const mostActiveAgents = Array.from(agentActivityMap.values())
      .sort((a, b) => b.activityCount - a.activityCount)
      .slice(0, 5);

    return {
      totalAgentsActive: agentActivityMap.size,
      totalTasksCompletedToday,
      mostActiveAgents,
      teamProjects: projectSummaries,
    };
  }

  /**
   * Check if team server is enabled
   * Future: Will check environment variable or config
   */
  isTeamServerEnabled(): boolean {
    return false; // MVP: Always false
  }

  /**
   * Fetch team metrics from server
   * Future implementation for multi-user collaboration
   */
  async fetchTeamMetrics(): Promise<TeamMetrics> {
    // Future: API call to team server
    throw new Error('Team server not implemented in MVP');
  }
}

export const teamService = new TeamService();

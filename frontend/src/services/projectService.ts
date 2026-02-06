import type { DiscoveredProject } from '@virtual-office/shared';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface ScanDirectoryResponse {
  success: boolean;
  directory: string;
  projectsFound: number;
  projects: DiscoveredProject[];
  error?: string;
}

export interface ValidateProjectResponse {
  success: boolean;
  path: string;
  isValid: boolean;
  hasAiosCore: boolean;
  hasAiosConfig: boolean;
  aiosVersion: string | null;
  error?: string;
}

export const projectService = {
  /**
   * Scans a directory for AIOS projects
   */
  async scanDirectory(
    directory: string,
    recursive: boolean = true,
    maxDepth: number = 3
  ): Promise<ScanDirectoryResponse> {
    try {
      const response = await fetch(`${API_URL}/api/projects/scan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ directory, recursive, maxDepth }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to scan directory');
      }

      return await response.json();
    } catch (error) {
      console.error('Error scanning directory:', error);
      throw error;
    }
  },

  /**
   * Validates if a path is a valid AIOS project
   */
  async validateProject(path: string): Promise<ValidateProjectResponse> {
    try {
      const response = await fetch(`${API_URL}/api/projects/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ path }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to validate project');
      }

      return await response.json();
    } catch (error) {
      console.error('Error validating project:', error);
      throw error;
    }
  },

  /**
   * Scans multiple directories for AIOS projects
   */
  async scanMultipleDirectories(
    directories: string[],
    recursive: boolean = true,
    maxDepth: number = 3
  ): Promise<DiscoveredProject[]> {
    const allProjects: DiscoveredProject[] = [];
    const projectPaths = new Set<string>();

    await Promise.allSettled(
      directories.map(async (directory) => {
        try {
          const result = await this.scanDirectory(directory, recursive, maxDepth);
          if (result.success) {
            // Filter out duplicates based on path
            result.projects.forEach((project) => {
              if (!projectPaths.has(project.path)) {
                projectPaths.add(project.path);
                allProjects.push(project);
              }
            });
          }
        } catch (error) {
          console.error(`Failed to scan directory ${directory}:`, error);
        }
      })
    );

    return allProjects;
  },
};

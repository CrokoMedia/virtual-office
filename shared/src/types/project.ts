export type ProjectStatus = 'valid' | 'invalid' | 'warning';

export interface Project {
  id: string;
  name: string;
  path: string;
  aiosVersion: string | null;
  status: ProjectStatus;
  isArchived: boolean;
  addedAt: Date;
  lastAccessedAt: Date | null;
}

export interface ProjectConfig {
  projects: Project[];
  scanDirectories: string[];
  activeProjectId: string | null;
}

export interface DiscoveredProject {
  name: string;
  path: string;
  aiosVersion: string | null;
  hasAiosCore: boolean;
  hasAiosConfig: boolean;
}

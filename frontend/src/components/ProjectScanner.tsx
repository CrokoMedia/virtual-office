import React, { useState, useEffect } from 'react';
import { Search, FolderOpen, CheckCircle, AlertCircle, Plus } from 'lucide-react';
import { useProjectStore } from '../store/projects';
import { projectService } from '../services/projectService';
import type { DiscoveredProject } from '@virtual-office/shared';

export const ProjectScanner: React.FC = () => {
  const { scanDirectories, addProject, projects } = useProjectStore();
  const [scanning, setScanning] = useState(false);
  const [discoveredProjects, setDiscoveredProjects] = useState<DiscoveredProject[]>([]);
  const [scanError, setScanError] = useState<string | null>(null);
  const [addedProjects, setAddedProjects] = useState<Set<string>>(new Set());

  // Track which projects are already added
  useEffect(() => {
    const existingPaths = new Set(projects.map((p) => p.path));
    setAddedProjects(existingPaths);
  }, [projects]);

  const handleScan = async () => {
    setScanning(true);
    setDiscoveredProjects([]);
    setScanError(null);

    try {
      const discovered = await projectService.scanMultipleDirectories(scanDirectories);

      // Filter out already added projects
      const newDiscovered = discovered.filter(
        (d) => !projects.some((p) => p.path === d.path)
      );

      setDiscoveredProjects(newDiscovered);

      if (newDiscovered.length === 0 && discovered.length > 0) {
        setScanError('All discovered projects are already added.');
      } else if (newDiscovered.length === 0) {
        setScanError('No AIOS projects found in configured directories.');
      }
    } catch (error) {
      setScanError(
        error instanceof Error ? error.message : 'Failed to scan directories'
      );
    } finally {
      setScanning(false);
    }
  };

  const handleAddDiscovered = async (project: DiscoveredProject) => {
    try {
      // Validate before adding
      const validation = await projectService.validateProject(project.path);

      if (!validation.isValid) {
        alert(
          `Project validation failed: ${validation.error || 'Project is not a valid AIOS project'}`
        );
        return;
      }

      const status = validation.isValid
        ? 'valid'
        : validation.error
          ? 'invalid'
          : 'warning';

      addProject({
        name: project.name,
        path: project.path,
        aiosVersion: validation.aiosVersion,
        status,
        isArchived: false,
      });

      setAddedProjects((prev) => new Set([...prev, project.path]));
      setDiscoveredProjects((prev) => prev.filter((p) => p.path !== project.path));
    } catch (error) {
      alert(
        `Failed to add project: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  };

  const getProjectStatus = (project: DiscoveredProject): 'valid' | 'partial' => {
    if (project.hasAiosCore && project.hasAiosConfig) {
      return 'valid';
    }
    return 'partial';
  };

  const isProjectAdded = (path: string): boolean => {
    return addedProjects.has(path);
  };

  return (
    <div className="space-y-6">
      {/* Scan Action */}
      <section>
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-text-primary mb-2">
              Discover AIOS Projects
            </h3>
            <p className="text-sm text-text-secondary">
              Scan configured directories for AIOS projects
            </p>
          </div>
        </div>

        {scanDirectories.length === 0 ? (
          <div className="bg-surface-secondary border border-surface-tertiary rounded-md p-6 text-center">
            <AlertCircle className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
            <p className="text-sm text-text-primary mb-1">No scan directories configured</p>
            <p className="text-xs text-text-tertiary">
              Add directories in the General tab to start discovering projects
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-surface-secondary rounded-md p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    Scanning {scanDirectories.length} director{scanDirectories.length === 1 ? 'y' : 'ies'}
                  </p>
                  <div className="mt-1 space-y-1">
                    {scanDirectories.map((dir, index) => (
                      <p key={index} className="text-xs text-text-tertiary font-mono">
                        {dir}
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={handleScan}
                disabled={scanning}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-surface-tertiary disabled:text-text-tertiary text-white text-sm rounded transition-colors font-semibold flex items-center justify-center gap-2"
              >
                {scanning ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Scanning...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Scan for Projects
                  </>
                )}
              </button>
            </div>

            {scanError && (
              <div className="bg-red-500 bg-opacity-10 border border-red-500 rounded-md p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-red-500">Scan Error</p>
                  <p className="text-sm text-text-secondary mt-1">{scanError}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Discovered Projects */}
      {discoveredProjects.length > 0 && (
        <section>
          <h3 className="text-lg font-semibold text-text-primary mb-4">
            Discovered Projects ({discoveredProjects.length})
          </h3>

          <div className="space-y-2">
            {discoveredProjects.map((project, index) => {
              const status = getProjectStatus(project);
              const added = isProjectAdded(project.path);

              return (
                <div
                  key={index}
                  className={`bg-surface-secondary p-4 rounded-md border-l-4 ${
                    status === 'valid' ? 'border-green-500' : 'border-yellow-500'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <FolderOpen className="w-4 h-4 text-text-secondary flex-shrink-0" />
                        <h4 className="text-sm font-semibold text-text-primary">
                          {project.name}
                        </h4>
                        {added && (
                          <span className="flex items-center gap-1 px-2 py-0.5 bg-green-500 bg-opacity-20 text-green-500 text-xs rounded">
                            <CheckCircle className="w-3 h-3" />
                            Added
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-text-secondary font-mono truncate mb-2">
                        {project.path}
                      </p>

                      <div className="flex items-center gap-3 text-xs">
                        <span
                          className={`px-2 py-1 rounded ${
                            project.hasAiosCore
                              ? 'bg-green-500 bg-opacity-20 text-green-500'
                              : 'bg-gray-500 bg-opacity-20 text-gray-500'
                          }`}
                        >
                          {project.hasAiosCore ? '✓' : '✗'} .aios-core/
                        </span>
                        <span
                          className={`px-2 py-1 rounded ${
                            project.hasAiosConfig
                              ? 'bg-green-500 bg-opacity-20 text-green-500'
                              : 'bg-gray-500 bg-opacity-20 text-gray-500'
                          }`}
                        >
                          {project.hasAiosConfig ? '✓' : '✗'} aios.config.js
                        </span>
                        {project.aiosVersion && (
                          <span className="px-2 py-1 bg-blue-500 bg-opacity-20 text-blue-500 rounded">
                            v{project.aiosVersion}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleAddDiscovered(project)}
                      disabled={added}
                      className="px-3 py-1 bg-green-600 hover:bg-green-700 disabled:bg-surface-tertiary disabled:text-text-tertiary text-white text-xs rounded transition-colors font-semibold flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      {added ? 'Added' : 'Add'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* No Results */}
      {!scanning && discoveredProjects.length === 0 && scanDirectories.length > 0 && !scanError && (
        <div className="text-center py-8 text-text-tertiary">
          <Search className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">Click "Scan for Projects" to discover AIOS projects</p>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { Trash2, Archive, ArchiveRestore, Edit2, Check, X } from 'lucide-react';
import { useProjectStore } from '../store/projects';

export const ProjectManagement: React.FC = () => {
  const { projects, removeProject, archiveProject, unarchiveProject, renameProject } =
    useProjectStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const startEditing = (projectId: string, currentName: string) => {
    setEditingId(projectId);
    setEditingName(currentName);
  };

  const saveEdit = (projectId: string) => {
    if (editingName.trim()) {
      renameProject(projectId, editingName.trim());
      setEditingId(null);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  const handleRemove = (projectId: string, projectName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove "${projectName}"?\n\nThis will only remove it from Virtual Office, not delete the project files.`
    );
    if (confirmed) {
      removeProject(projectId);
    }
  };

  const activeProjects = projects.filter((p) => !p.isArchived);
  const archivedProjects = projects.filter((p) => p.isArchived);

  return (
    <div className="space-y-6">
      {/* Active Projects */}
      <section>
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          Active Projects ({activeProjects.length})
        </h3>

        {activeProjects.length === 0 ? (
          <div className="text-sm text-text-tertiary text-center py-8">
            No active projects
          </div>
        ) : (
          <div className="space-y-2">
            {activeProjects.map((project) => (
              <div
                key={project.id}
                className="bg-surface-secondary p-4 rounded-md border-l-4 border-blue-500"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    {editingId === project.id ? (
                      <div className="flex items-center gap-2 mb-2">
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveEdit(project.id);
                            if (e.key === 'Escape') cancelEdit();
                          }}
                          className="flex-1 px-2 py-1 text-sm bg-surface-primary border border-surface-tertiary rounded text-text-primary focus:outline-none focus:ring-2 focus:ring-blue-500"
                          autoFocus
                        />
                        <button
                          onClick={() => saveEdit(project.id)}
                          className="p-1 rounded hover:bg-surface-tertiary text-green-500"
                          aria-label="Save"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="p-1 rounded hover:bg-surface-tertiary text-text-secondary"
                          aria-label="Cancel"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <h4 className="text-sm font-semibold text-text-primary mb-1">
                        {project.name}
                      </h4>
                    )}
                    <p className="text-xs text-text-secondary font-mono truncate">
                      {project.path}
                    </p>
                    {project.aiosVersion && (
                      <p className="text-xs text-text-tertiary mt-1">
                        AIOS {project.aiosVersion}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span
                      className={`px-2 py-1 text-xs rounded ${
                        project.status === 'valid'
                          ? 'bg-green-500 bg-opacity-20 text-green-500'
                          : project.status === 'warning'
                          ? 'bg-yellow-500 bg-opacity-20 text-yellow-500'
                          : 'bg-red-500 bg-opacity-20 text-red-500'
                      }`}
                    >
                      {project.status}
                    </span>

                    <button
                      onClick={() => startEditing(project.id, project.name)}
                      className="p-2 rounded hover:bg-surface-tertiary text-text-secondary hover:text-blue-500 transition-colors"
                      title="Rename project"
                      aria-label="Rename project"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => archiveProject(project.id)}
                      className="p-2 rounded hover:bg-surface-tertiary text-text-secondary hover:text-yellow-500 transition-colors"
                      title="Archive project"
                      aria-label="Archive project"
                    >
                      <Archive className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleRemove(project.id, project.name)}
                      className="p-2 rounded hover:bg-surface-tertiary text-text-secondary hover:text-red-500 transition-colors"
                      title="Remove project"
                      aria-label="Remove project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Archived Projects */}
      {archivedProjects.length > 0 && (
        <section>
          <h3 className="text-lg font-semibold text-text-primary mb-4">
            Archived Projects ({archivedProjects.length})
          </h3>

          <div className="space-y-2">
            {archivedProjects.map((project) => (
              <div
                key={project.id}
                className="bg-surface-secondary p-4 rounded-md border-l-4 border-gray-500 opacity-75"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-text-primary mb-1">
                      {project.name}
                    </h4>
                    <p className="text-xs text-text-secondary font-mono truncate">
                      {project.path}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => unarchiveProject(project.id)}
                      className="p-2 rounded hover:bg-surface-tertiary text-text-secondary hover:text-green-500 transition-colors"
                      title="Unarchive project"
                      aria-label="Unarchive project"
                    >
                      <ArchiveRestore className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleRemove(project.id, project.name)}
                      className="p-2 rounded hover:bg-surface-tertiary text-text-secondary hover:text-red-500 transition-colors"
                      title="Remove project"
                      aria-label="Remove project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

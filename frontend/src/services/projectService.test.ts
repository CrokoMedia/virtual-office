import { describe, it, expect, beforeEach, vi } from 'vitest';
import { projectService } from './projectService';

describe('projectService', () => {
  beforeEach(() => {
    // Reset fetch mock
    global.fetch = vi.fn();
  });

  describe('scanDirectory', () => {
    it('should successfully scan a directory', async () => {
      const mockResponse = {
        success: true,
        directory: '/test/path',
        projectsFound: 2,
        projects: [
          {
            name: 'Project 1',
            path: '/test/path/project1',
            aiosVersion: '2.0.0',
            hasAiosCore: true,
            hasAiosConfig: true,
          },
          {
            name: 'Project 2',
            path: '/test/path/project2',
            aiosVersion: '1.5.0',
            hasAiosCore: false,
            hasAiosConfig: true,
          },
        ],
      };

      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await projectService.scanDirectory('/test/path');

      expect(result).toEqual(mockResponse);
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/projects/scan',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ directory: '/test/path', recursive: true, maxDepth: 3 }),
        }
      );
    });

    it('should handle scan errors', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Directory not found' }),
      });

      await expect(projectService.scanDirectory('/invalid/path')).rejects.toThrow(
        'Directory not found'
      );
    });

    it('should pass custom scan parameters', async () => {
      const mockResponse = {
        success: true,
        directory: '/test',
        projectsFound: 0,
        projects: [],
      };

      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      await projectService.scanDirectory('/test', false, 5);

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/projects/scan',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ directory: '/test', recursive: false, maxDepth: 5 }),
        }
      );
    });
  });

  describe('validateProject', () => {
    it('should successfully validate a project', async () => {
      const mockResponse = {
        success: true,
        path: '/test/project',
        isValid: true,
        hasAiosCore: true,
        hasAiosConfig: true,
        aiosVersion: '2.0.0',
      };

      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await projectService.validateProject('/test/project');

      expect(result).toEqual(mockResponse);
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/projects/validate',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ path: '/test/project' }),
        }
      );
    });

    it('should handle validation errors', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Path not found' }),
      });

      await expect(projectService.validateProject('/invalid')).rejects.toThrow(
        'Path not found'
      );
    });
  });

  describe('scanMultipleDirectories', () => {
    it('should scan multiple directories and return all projects', async () => {
      const mockResponse1 = {
        success: true,
        directory: '/dir1',
        projectsFound: 1,
        projects: [
          {
            name: 'Project 1',
            path: '/dir1/project1',
            aiosVersion: '2.0.0',
            hasAiosCore: true,
            hasAiosConfig: true,
          },
        ],
      };

      const mockResponse2 = {
        success: true,
        directory: '/dir2',
        projectsFound: 1,
        projects: [
          {
            name: 'Project 2',
            path: '/dir2/project2',
            aiosVersion: '1.5.0',
            hasAiosCore: false,
            hasAiosConfig: true,
          },
        ],
      };

      (global.fetch as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockResponse1,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockResponse2,
        });

      const result = await projectService.scanMultipleDirectories(['/dir1', '/dir2']);

      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('Project 1');
      expect(result[1].name).toBe('Project 2');
    });

    it('should handle duplicate projects across directories', async () => {
      const duplicateProject = {
        name: 'Project 1',
        path: '/shared/project1',
        aiosVersion: '2.0.0',
        hasAiosCore: true,
        hasAiosConfig: true,
      };

      const mockResponse1 = {
        success: true,
        directory: '/dir1',
        projectsFound: 1,
        projects: [duplicateProject],
      };

      const mockResponse2 = {
        success: true,
        directory: '/dir2',
        projectsFound: 1,
        projects: [duplicateProject],
      };

      (global.fetch as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockResponse1,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockResponse2,
        });

      const result = await projectService.scanMultipleDirectories(['/dir1', '/dir2']);

      // Should only have one instance of the duplicate project
      expect(result).toHaveLength(1);
      expect(result[0].path).toBe('/shared/project1');
    });

    it('should continue scanning even if some directories fail', async () => {
      const mockResponse = {
        success: true,
        directory: '/dir2',
        projectsFound: 1,
        projects: [
          {
            name: 'Project 2',
            path: '/dir2/project2',
            aiosVersion: '1.5.0',
            hasAiosCore: false,
            hasAiosConfig: true,
          },
        ],
      };

      (global.fetch as ReturnType<typeof vi.fn>)
        .mockRejectedValueOnce(new Error('Directory not found'))
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockResponse,
        });

      const result = await projectService.scanMultipleDirectories(['/invalid', '/dir2']);

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Project 2');
    });

    it('should return empty array if no directories provided', async () => {
      const result = await projectService.scanMultipleDirectories([]);
      expect(result).toEqual([]);
    });
  });
});

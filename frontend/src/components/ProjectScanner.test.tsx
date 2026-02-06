import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProjectScanner } from './ProjectScanner';
import { useProjectStore } from '../store/projects';
import { projectService } from '../services/projectService';

// Mock the project store
vi.mock('../store/projects', () => ({
  useProjectStore: vi.fn(),
}));

// Mock the project service
vi.mock('../services/projectService', () => ({
  projectService: {
    scanMultipleDirectories: vi.fn(),
    validateProject: vi.fn(),
  },
}));

describe('ProjectScanner', () => {
  const mockAddProject = vi.fn();
  const mockProjects = [
    {
      id: '1',
      name: 'Existing Project',
      path: '/existing/project',
      aiosVersion: '1.0.0',
      status: 'valid' as const,
      isArchived: false,
      addedAt: new Date(),
      lastAccessedAt: null,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    (useProjectStore as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      scanDirectories: ['/test/dir1', '/test/dir2'],
      addProject: mockAddProject,
      projects: mockProjects,
    });
  });

  it('should render scan button when directories are configured', () => {
    render(<ProjectScanner />);

    expect(screen.getByText('Discover AIOS Projects')).toBeInTheDocument();
    expect(screen.getByText('Scan for Projects')).toBeInTheDocument();
    expect(screen.getByText(/Scanning 2 directories/)).toBeInTheDocument();
  });

  it('should show warning when no directories are configured', () => {
    (useProjectStore as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      scanDirectories: [],
      addProject: mockAddProject,
      projects: [],
    });

    render(<ProjectScanner />);

    expect(screen.getByText('No scan directories configured')).toBeInTheDocument();
    expect(
      screen.getByText('Add directories in the General tab to start discovering projects')
    ).toBeInTheDocument();
  });

  it('should scan directories and display discovered projects', async () => {
    const discoveredProjects = [
      {
        name: 'New Project 1',
        path: '/test/dir1/project1',
        aiosVersion: '2.0.0',
        hasAiosCore: true,
        hasAiosConfig: true,
      },
      {
        name: 'New Project 2',
        path: '/test/dir2/project2',
        aiosVersion: '1.5.0',
        hasAiosCore: false,
        hasAiosConfig: true,
      },
    ];

    (projectService.scanMultipleDirectories as ReturnType<typeof vi.fn>).mockResolvedValue(
      discoveredProjects
    );

    render(<ProjectScanner />);

    const scanButton = screen.getByText('Scan for Projects');
    await userEvent.click(scanButton);

    await waitFor(() => {
      expect(screen.getByText('Discovered Projects (2)')).toBeInTheDocument();
    });

    expect(screen.getByText('New Project 1')).toBeInTheDocument();
    expect(screen.getByText('New Project 2')).toBeInTheDocument();
    expect(screen.getByText('/test/dir1/project1')).toBeInTheDocument();
    expect(screen.getByText('/test/dir2/project2')).toBeInTheDocument();
  });

  it('should filter out already added projects', async () => {
    const discoveredProjects = [
      {
        name: 'Existing Project',
        path: '/existing/project',
        aiosVersion: '1.0.0',
        hasAiosCore: true,
        hasAiosConfig: true,
      },
      {
        name: 'New Project',
        path: '/new/project',
        aiosVersion: '2.0.0',
        hasAiosCore: true,
        hasAiosConfig: true,
      },
    ];

    (projectService.scanMultipleDirectories as ReturnType<typeof vi.fn>).mockResolvedValue(
      discoveredProjects
    );

    render(<ProjectScanner />);

    const scanButton = screen.getByText('Scan for Projects');
    await userEvent.click(scanButton);

    await waitFor(() => {
      expect(screen.getByText('Discovered Projects (1)')).toBeInTheDocument();
    });

    // Only the new project should be shown
    expect(screen.getByText('New Project')).toBeInTheDocument();
    expect(screen.queryByText('Existing Project')).not.toBeInTheDocument();
  });

  it('should add a discovered project when Add button is clicked', async () => {
    const discoveredProjects = [
      {
        name: 'New Project',
        path: '/new/project',
        aiosVersion: '2.0.0',
        hasAiosCore: true,
        hasAiosConfig: true,
      },
    ];

    const validationResult = {
      success: true,
      path: '/new/project',
      isValid: true,
      hasAiosCore: true,
      hasAiosConfig: true,
      aiosVersion: '2.0.0',
    };

    (projectService.scanMultipleDirectories as ReturnType<typeof vi.fn>).mockResolvedValue(
      discoveredProjects
    );
    (projectService.validateProject as ReturnType<typeof vi.fn>).mockResolvedValue(
      validationResult
    );

    render(<ProjectScanner />);

    const scanButton = screen.getByText('Scan for Projects');
    await userEvent.click(scanButton);

    await waitFor(() => {
      expect(screen.getByText('New Project')).toBeInTheDocument();
    });

    const addButtons = screen.getAllByText('Add');
    await userEvent.click(addButtons[0]);

    await waitFor(() => {
      expect(mockAddProject).toHaveBeenCalledWith({
        name: 'New Project',
        path: '/new/project',
        aiosVersion: '2.0.0',
        status: 'valid',
        isArchived: false,
      });
    });
  });

  it('should show error when scan fails', async () => {
    (projectService.scanMultipleDirectories as ReturnType<typeof vi.fn>).mockRejectedValue(
      new Error('Scan failed')
    );

    render(<ProjectScanner />);

    const scanButton = screen.getByText('Scan for Projects');
    await userEvent.click(scanButton);

    await waitFor(() => {
      expect(screen.getByText('Scan Error')).toBeInTheDocument();
      expect(screen.getByText('Scan failed')).toBeInTheDocument();
    });
  });

  it('should show validation error if project is invalid', async () => {
    const discoveredProjects = [
      {
        name: 'Invalid Project',
        path: '/invalid/project',
        aiosVersion: null,
        hasAiosCore: false,
        hasAiosConfig: false,
      },
    ];

    const validationResult = {
      success: true,
      path: '/invalid/project',
      isValid: false,
      hasAiosCore: false,
      hasAiosConfig: false,
      aiosVersion: null,
      error: 'Not a valid AIOS project',
    };

    (projectService.scanMultipleDirectories as ReturnType<typeof vi.fn>).mockResolvedValue(
      discoveredProjects
    );
    (projectService.validateProject as ReturnType<typeof vi.fn>).mockResolvedValue(
      validationResult
    );

    // Mock window.alert
    const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {});

    render(<ProjectScanner />);

    const scanButton = screen.getByText('Scan for Projects');
    await userEvent.click(scanButton);

    await waitFor(() => {
      expect(screen.getByText('Invalid Project')).toBeInTheDocument();
    });

    const addButtons = screen.getAllByText('Add');
    await userEvent.click(addButtons[0]);

    await waitFor(() => {
      expect(alertMock).toHaveBeenCalledWith(
        expect.stringContaining('Project validation failed')
      );
    });

    alertMock.mockRestore();
  });

  it('should display project markers correctly', async () => {
    const discoveredProjects = [
      {
        name: 'Full Project',
        path: '/full/project',
        aiosVersion: '2.0.0',
        hasAiosCore: true,
        hasAiosConfig: true,
      },
      {
        name: 'Partial Project',
        path: '/partial/project',
        aiosVersion: null,
        hasAiosCore: false,
        hasAiosConfig: true,
      },
    ];

    (projectService.scanMultipleDirectories as ReturnType<typeof vi.fn>).mockResolvedValue(
      discoveredProjects
    );

    render(<ProjectScanner />);

    const scanButton = screen.getByText('Scan for Projects');
    await userEvent.click(scanButton);

    await waitFor(() => {
      expect(screen.getByText('Discovered Projects (2)')).toBeInTheDocument();
    });

    // Check for markers
    const aiosCoreMarkers = screen.getAllByText(/\.aios-core\//);
    const aiosConfigMarkers = screen.getAllByText(/aios\.config\.js/);

    expect(aiosCoreMarkers).toHaveLength(2);
    expect(aiosConfigMarkers).toHaveLength(2);
  });

  it('should show empty state before scanning', () => {
    render(<ProjectScanner />);

    expect(
      screen.getByText('Click "Scan for Projects" to discover AIOS projects')
    ).toBeInTheDocument();
  });

  it('should disable Add button for already added projects', async () => {
    const newProject = {
      name: 'New Project',
      path: '/new/project',
      aiosVersion: '2.0.0',
      hasAiosCore: true,
      hasAiosConfig: true,
    };

    const discoveredProjects = [newProject];

    const validationResult = {
      success: true,
      path: '/new/project',
      isValid: true,
      hasAiosCore: true,
      hasAiosConfig: true,
      aiosVersion: '2.0.0',
    };

    (projectService.scanMultipleDirectories as ReturnType<typeof vi.fn>).mockResolvedValue(
      discoveredProjects
    );
    (projectService.validateProject as ReturnType<typeof vi.fn>).mockResolvedValue(
      validationResult
    );

    render(<ProjectScanner />);

    const scanButton = screen.getByText('Scan for Projects');
    await userEvent.click(scanButton);

    await waitFor(() => {
      expect(screen.getByText('New Project')).toBeInTheDocument();
    });

    const addButtons = screen.getAllByText('Add');
    await userEvent.click(addButtons[0]);

    await waitFor(() => {
      expect(mockAddProject).toHaveBeenCalled();
    });

    // After clicking Add, the project should be removed from the discovered list
    // since we filter it out in the handleAddDiscovered function
    await waitFor(() => {
      expect(screen.queryByText('New Project')).not.toBeInTheDocument();
    });
  });
});

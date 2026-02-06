import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AgentDetailPanel } from './AgentDetailPanel';
import type { Agent } from '@virtual-office/shared';

const mockAgent: Agent = {
  id: 'dev-1',
  name: 'Dex',
  role: 'dev',
  status: 'online',
};

const mockActivities = [
  {
    id: '1',
    activity_type: 'code' as const,
    content: 'console.log("Hello World");',
    timestamp: new Date('2026-02-07T10:00:00Z'),
    file_path: 'src/index.ts',
  },
  {
    id: '2',
    activity_type: 'command' as const,
    content: 'npm test',
    timestamp: new Date('2026-02-07T10:01:00Z'),
  },
  {
    id: '3',
    activity_type: 'file_operation' as const,
    content: 'Created file: package.json',
    timestamp: new Date('2026-02-07T10:02:00Z'),
  },
];

// Mock clipboard API
Object.assign(navigator, {
  clipboard: {
    writeText: vi.fn(() => Promise.resolve()),
  },
});

describe('AgentDetailPanel', () => {
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    onClose.mockClear();
  });

  it('does not render when isOpen is false', () => {
    const { container } = render(
      <AgentDetailPanel agent={mockAgent} activities={[]} isOpen={false} onClose={onClose} />
    );
    expect(container.querySelector('[role="dialog"]')).not.toBeInTheDocument();
  });

  it('does not render when agent is null', () => {
    const { container } = render(
      <AgentDetailPanel agent={null} activities={[]} isOpen={true} onClose={onClose} />
    );
    expect(container.querySelector('[role="dialog"]')).not.toBeInTheDocument();
  });

  it('renders when isOpen is true and agent is provided', () => {
    render(
      <AgentDetailPanel
        agent={mockAgent}
        activities={mockActivities}
        isOpen={true}
        onClose={onClose}
      />
    );

    expect(screen.getByText('Dex')).toBeInTheDocument();
    expect(screen.getByText(/dev/i)).toBeInTheDocument();
    expect(screen.getByText(/Activity Log/i)).toBeInTheDocument();
  });

  it('displays all activity items', () => {
    render(
      <AgentDetailPanel
        agent={mockAgent}
        activities={mockActivities}
        isOpen={true}
        onClose={onClose}
      />
    );

    expect(screen.getByText(/console.log/)).toBeInTheDocument();
    expect(screen.getByText(/npm test/)).toBeInTheDocument();
    expect(screen.getByText(/Created file/)).toBeInTheDocument();
  });

  it('displays file path when present', () => {
    render(
      <AgentDetailPanel
        agent={mockAgent}
        activities={mockActivities}
        isOpen={true}
        onClose={onClose}
      />
    );

    expect(screen.getByText(/src\/index.ts/)).toBeInTheDocument();
  });

  it('shows empty state when no activities', () => {
    render(
      <AgentDetailPanel agent={mockAgent} activities={[]} isOpen={true} onClose={onClose} />
    );

    expect(screen.getByText('No activity yet')).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    render(
      <AgentDetailPanel
        agent={mockAgent}
        activities={mockActivities}
        isOpen={true}
        onClose={onClose}
      />
    );

    const closeButton = screen.getByLabelText('Close detail panel');
    fireEvent.click(closeButton);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when ESC key is pressed', () => {
    render(
      <AgentDetailPanel
        agent={mockAgent}
        activities={mockActivities}
        isOpen={true}
        onClose={onClose}
      />
    );

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when backdrop is clicked', () => {
    const { container } = render(
      <AgentDetailPanel
        agent={mockAgent}
        activities={mockActivities}
        isOpen={true}
        onClose={onClose}
      />
    );

    const backdrop = container.querySelector('.fixed.inset-0.bg-black');
    if (backdrop) {
      fireEvent.click(backdrop);
      expect(onClose).toHaveBeenCalledTimes(1);
    }
  });

  it('copies activity log to clipboard when copy button is clicked', async () => {
    render(
      <AgentDetailPanel
        agent={mockAgent}
        activities={mockActivities}
        isOpen={true}
        onClose={onClose}
      />
    );

    const copyButton = screen.getByLabelText('Copy activity log');
    fireEvent.click(copyButton);

    expect(navigator.clipboard.writeText).toHaveBeenCalled();
  });

  it('shows check icon after successful copy', async () => {
    render(
      <AgentDetailPanel
        agent={mockAgent}
        activities={mockActivities}
        isOpen={true}
        onClose={onClose}
      />
    );

    const copyButton = screen.getByLabelText('Copy activity log');
    fireEvent.click(copyButton);

    // Wait for state update
    await new Promise((resolve) => setTimeout(resolve, 50));

    const checkIcon = screen.getByLabelText('Copy activity log').querySelector('svg.lucide-check');
    expect(checkIcon).toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    render(
      <AgentDetailPanel
        agent={mockAgent}
        activities={mockActivities}
        isOpen={true}
        onClose={onClose}
      />
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby', 'panel-title');
    expect(dialog).toHaveAttribute('aria-describedby', 'panel-description');
  });

  it('displays activity count in header', () => {
    render(
      <AgentDetailPanel
        agent={mockAgent}
        activities={mockActivities}
        isOpen={true}
        onClose={onClose}
      />
    );

    expect(screen.getByText(/3 of 3 operations/)).toBeInTheDocument();
  });

  it('applies slide-in-right animation class', () => {
    const { container } = render(
      <AgentDetailPanel
        agent={mockAgent}
        activities={mockActivities}
        isOpen={true}
        onClose={onClose}
      />
    );

    const panel = container.querySelector('.animate-slide-in-right');
    expect(panel).toBeInTheDocument();
  });

  describe('Activity Filtering', () => {
    it('filters activities by type', () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      // Initially shows all activities
      expect(screen.getByText(/console.log/)).toBeInTheDocument();
      expect(screen.getByText(/npm test/)).toBeInTheDocument();

      // Filter by "code" type
      const typeFilter = screen.getByLabelText('Type') as HTMLSelectElement;
      fireEvent.change(typeFilter, { target: { value: 'code' } });

      // Should show only code activities
      expect(screen.getByText(/console.log/)).toBeInTheDocument();
      expect(screen.queryByText(/npm test/)).not.toBeInTheDocument();
    });

    it('filters activities by time range', () => {
      const oldActivity = {
        id: '4',
        activity_type: 'code' as const,
        content: 'Old activity',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      };

      const recentActivity = {
        id: '5',
        activity_type: 'code' as const,
        content: 'Recent activity',
        timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
      };

      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={[oldActivity, recentActivity]}
          isOpen={true}
          onClose={onClose}
        />
      );

      // Filter by "last hour"
      const timeFilter = screen.getByLabelText('Time Range') as HTMLSelectElement;
      fireEvent.change(timeFilter, { target: { value: 'last_hour' } });

      // Should show only recent activity
      expect(screen.getByText(/Recent activity/)).toBeInTheDocument();
      expect(screen.queryByText(/Old activity/)).not.toBeInTheDocument();
    });

    it('filters activities by search keyword', () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      // Search for "test"
      const searchInput = screen.getByLabelText('Search') as HTMLInputElement;
      fireEvent.change(searchInput, { target: { value: 'test' } });

      // Should show filtered count (only 1 activity matches "test")
      expect(screen.getByText(/1 of 3 operations/)).toBeInTheDocument();

      // Should not show activities without "test"
      expect(screen.queryByText(/console.log/)).not.toBeInTheDocument();
    });

    it('highlights search keyword in activity content', () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      // Search for "test"
      const searchInput = screen.getByLabelText('Search');
      fireEvent.change(searchInput, { target: { value: 'test' } });

      // Check that "test" is highlighted (wrapped in <mark>)
      const highlighted = screen.getByText(/test/).closest('pre');
      expect(highlighted?.innerHTML).toContain('<mark');
    });

    it('shows empty state when filters produce no results', () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      // Search for something that doesn't exist
      const searchInput = screen.getByLabelText('Search');
      fireEvent.change(searchInput, { target: { value: 'nonexistent' } });

      expect(screen.getByText(/No activities match your filters/)).toBeInTheDocument();
    });

    it('clears all filters when clear button is clicked', () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      // Apply filters
      const typeFilter = screen.getByLabelText('Type') as HTMLSelectElement;
      const timeFilter = screen.getByLabelText('Time Range') as HTMLSelectElement;
      const searchInput = screen.getByLabelText('Search') as HTMLInputElement;

      fireEvent.change(typeFilter, { target: { value: 'code' } });
      fireEvent.change(timeFilter, { target: { value: 'last_hour' } });
      fireEvent.change(searchInput, { target: { value: 'test' } });

      // Clear filters
      const clearButton = screen.getByText(/Clear Filters/);
      fireEvent.click(clearButton);

      // All filters should be reset
      expect(typeFilter.value).toBe('all');
      expect(timeFilter.value).toBe('all');
      expect(searchInput.value).toBe('');
    });

    it('shows clear filters button only when filters are active', () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      // Initially, clear button should not be visible
      expect(screen.queryByText(/Clear Filters/)).not.toBeInTheDocument();

      // Apply a filter
      const typeFilter = screen.getByLabelText('Type');
      fireEvent.change(typeFilter, { target: { value: 'code' } });

      // Clear button should now be visible
      expect(screen.getByText(/Clear Filters/)).toBeInTheDocument();
    });

    it('updates activity count in header based on filters', () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      // Initially shows all activities
      expect(screen.getByText(/3 of 3 operations/)).toBeInTheDocument();

      // Apply filter
      const typeFilter = screen.getByLabelText('Type');
      fireEvent.change(typeFilter, { target: { value: 'code' } });

      // Should show filtered count
      expect(screen.getByText(/1 of 3 operations/)).toBeInTheDocument();
    });

    it('applies multiple filters simultaneously', () => {
      const allActivities = [
        ...mockActivities,
        {
          id: '4',
          activity_type: 'code' as const,
          content: 'Another test',
          timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
        },
      ];

      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={allActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      // Apply type filter
      const typeFilter = screen.getByLabelText('Type');
      fireEvent.change(typeFilter, { target: { value: 'code' } });

      // Apply search filter
      const searchInput = screen.getByLabelText('Search');
      fireEvent.change(searchInput, { target: { value: 'test' } });

      // Should show only activities that match both filters (1 of 4)
      expect(screen.getByText(/1 of 4 operations/)).toBeInTheDocument();

      // Should not show activities that don't match both filters
      expect(screen.queryByText(/console.log/)).not.toBeInTheDocument();
    });
  });

  describe('Activity Export', () => {
    // Mock URL.createObjectURL and URL.revokeObjectURL
    const mockCreateObjectURL = vi.fn(() => 'blob:mock-url');
    const mockRevokeObjectURL = vi.fn();

    beforeEach(() => {
      global.URL.createObjectURL = mockCreateObjectURL;
      global.URL.revokeObjectURL = mockRevokeObjectURL;
      mockCreateObjectURL.mockClear();
      mockRevokeObjectURL.mockClear();
    });

    it('shows export menu when export button is clicked', () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      const exportButton = screen.getByLabelText('Export activity log');
      fireEvent.click(exportButton);

      expect(screen.getByText('Export JSON')).toBeInTheDocument();
      expect(screen.getByText('Export CSV')).toBeInTheDocument();
    });

    it('calls URL.createObjectURL when exporting JSON', () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      const exportButton = screen.getByLabelText('Export activity log');
      fireEvent.click(exportButton);

      const jsonButton = screen.getByText('Export JSON');
      fireEvent.click(jsonButton);

      expect(mockCreateObjectURL).toHaveBeenCalled();
      expect(mockRevokeObjectURL).toHaveBeenCalled();
    });

    it('calls URL.createObjectURL when exporting CSV', () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      const exportButton = screen.getByLabelText('Export activity log');
      fireEvent.click(exportButton);

      const csvButton = screen.getByText('Export CSV');
      fireEvent.click(csvButton);

      expect(mockCreateObjectURL).toHaveBeenCalled();
      expect(mockRevokeObjectURL).toHaveBeenCalled();
    });

    it('closes export menu after export', () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      const exportButton = screen.getByLabelText('Export activity log');
      fireEvent.click(exportButton);

      const jsonButton = screen.getByText('Export JSON');
      fireEvent.click(jsonButton);

      // Export menu should be closed
      expect(screen.queryByText('Export JSON')).not.toBeInTheDocument();
    });

    it('shows check icon after successful export', async () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      const exportButton = screen.getByLabelText('Export activity log');
      fireEvent.click(exportButton);

      const jsonButton = screen.getByText('Export JSON');
      fireEvent.click(jsonButton);

      // Wait for state update
      await new Promise((resolve) => setTimeout(resolve, 50));

      const checkIcon = screen.getByLabelText('Export activity log').querySelector('svg.lucide-check');
      expect(checkIcon).toBeInTheDocument();
    });
  });

  describe('Command Execution', () => {
    it('shows command input when agent is online', () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      const commandInput = screen.getByLabelText('Agent command input');
      expect(commandInput).toBeInTheDocument();
      expect(screen.getByText('Send')).toBeInTheDocument();
    });

    it('does not show command input when agent is offline', () => {
      const offlineAgent = { ...mockAgent, status: 'offline' as const };
      render(
        <AgentDetailPanel
          agent={offlineAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      expect(screen.queryByLabelText('Agent command input')).not.toBeInTheDocument();
    });

    it('validates command starts with asterisk', () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      const commandInput = screen.getByLabelText('Agent command input');
      const sendButton = screen.getByText('Send');

      fireEvent.change(commandInput, { target: { value: 'help' } });
      fireEvent.click(sendButton);

      expect(screen.getByText(/Commands must start with/)).toBeInTheDocument();
    });

    it('validates command against whitelist', () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      const commandInput = screen.getByLabelText('Agent command input');
      const sendButton = screen.getByText('Send');

      fireEvent.change(commandInput, { target: { value: '*invalidcommand' } });
      fireEvent.click(sendButton);

      expect(screen.getByText(/not recognized/)).toBeInTheDocument();
    });

    it('accepts valid commands', async () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      const commandInput = screen.getByLabelText('Agent command input') as HTMLInputElement;
      const sendButton = screen.getByText('Send');

      fireEvent.change(commandInput, { target: { value: '*help' } });
      fireEvent.click(sendButton);

      // Wait for async command execution
      await new Promise((resolve) => setTimeout(resolve, 600));

      // Command should be cleared after execution
      expect(commandInput.value).toBe('');
    });

    it('navigates command history with arrow keys', async () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      const commandInput = screen.getByLabelText('Agent command input') as HTMLInputElement;
      const sendButton = screen.getByText('Send');

      // Execute first command
      fireEvent.change(commandInput, { target: { value: '*help' } });
      fireEvent.click(sendButton);

      // Wait for async execution
      await new Promise((resolve) => setTimeout(resolve, 600));

      // Execute second command
      fireEvent.change(commandInput, { target: { value: '*status' } });
      fireEvent.click(sendButton);

      // Wait for async execution
      await new Promise((resolve) => setTimeout(resolve, 600));

      // Navigate back with arrow up
      fireEvent.keyDown(commandInput, { key: 'ArrowUp' });
      expect(commandInput.value).toBe('*status');

      fireEvent.keyDown(commandInput, { key: 'ArrowUp' });
      expect(commandInput.value).toBe('*help');

      // Navigate forward with arrow down
      fireEvent.keyDown(commandInput, { key: 'ArrowDown' });
      expect(commandInput.value).toBe('*status');
    });

    it('shows rate limit counter', () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      expect(screen.getByText('10/10')).toBeInTheDocument();
      expect(screen.getByText(/10 commands remaining/)).toBeInTheDocument();
    });

    it('decrements rate limit after command execution', () => {
      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      const commandInput = screen.getByLabelText('Agent command input');
      const sendButton = screen.getByText('Send');

      fireEvent.change(commandInput, { target: { value: '*help' } });
      fireEvent.click(sendButton);

      expect(screen.getByText('9/10')).toBeInTheDocument();
    });

    it('shows confirmation dialog for destructive commands', () => {
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

      render(
        <AgentDetailPanel
          agent={mockAgent}
          activities={mockActivities}
          isOpen={true}
          onClose={onClose}
        />
      );

      const commandInput = screen.getByLabelText('Agent command input');
      const sendButton = screen.getByText('Send');

      fireEvent.change(commandInput, { target: { value: '*exit' } });
      fireEvent.click(sendButton);

      expect(confirmSpy).toHaveBeenCalled();
      expect(screen.getByText(/cancelled/)).toBeInTheDocument();

      confirmSpy.mockRestore();
    });
  });
});

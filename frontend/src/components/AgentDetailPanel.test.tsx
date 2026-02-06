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

    expect(screen.getByText(/Last 3 operations/)).toBeInTheDocument();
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
});

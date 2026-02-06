import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { AgentWorkspace } from './AgentWorkspace';
import type { Agent } from '@virtual-office/shared';
import { useWebSocketStore } from '../store/websocket';

describe('Agent Status Visualization (Story 1.4)', () => {
  beforeEach(() => {
    useWebSocketStore.getState().reset();
  });

  describe('Online State', () => {
    it('should display agent avatar when online', () => {
      const agent: Agent = {
        id: 'dev-1',
        name: 'Dex',
        role: 'dev',
        status: 'online',
      };

      const { container } = render(<AgentWorkspace agent={agent} />);

      // Avatar should be visible (opacity-100)
      const avatarElements = container.querySelectorAll('.opacity-100');
      expect(avatarElements.length).toBeGreaterThan(0);

      // Status indicator should show online
      expect(screen.getByLabelText('Agent is online')).toBeInTheDocument();
    });

    it('should show active monitor indicator when online', () => {
      const agent: Agent = {
        id: 'dev-1',
        name: 'Dex',
        role: 'dev',
        status: 'online',
      };

      render(<AgentWorkspace agent={agent} />);

      // Online status indicator
      const statusIndicator = screen.getByLabelText('Agent is online');
      expect(statusIndicator).toHaveClass('bg-status-online');
    });

    it('should display tooltip with active status', () => {
      const agent: Agent = {
        id: 'dev-1',
        name: 'Dex',
        role: 'dev',
        status: 'online',
      };

      render(<AgentWorkspace agent={agent} />);

      const workspace = screen.getByRole('article');
      expect(workspace).toHaveAttribute('title', 'Dex - Active (dev)');
    });
  });

  describe('Offline State', () => {
    it('should hide agent avatar when offline', () => {
      const agent: Agent = {
        id: 'dev-1',
        name: 'Dex',
        role: 'dev',
        status: 'offline',
      };

      const { container } = render(<AgentWorkspace agent={agent} />);

      // Avatar container should have opacity-0
      const offlineAvatar = container.querySelector('.absolute.inset-0.flex.items-center.justify-center.opacity-0');
      expect(offlineAvatar).toBeInTheDocument();

      // Empty chair should be visible
      const emptyChair = container.querySelector('.opacity-100');
      expect(emptyChair).toBeInTheDocument();
    });

    it('should show standby monitor indicator when offline', () => {
      const agent: Agent = {
        id: 'dev-1',
        name: 'Dex',
        role: 'dev',
        status: 'offline',
      };

      render(<AgentWorkspace agent={agent} />);

      const statusIndicator = screen.getByLabelText('Agent is offline');
      expect(statusIndicator).toHaveClass('bg-status-offline');
    });

    it('should display tooltip with offline status', () => {
      const agent: Agent = {
        id: 'dev-1',
        name: 'Dex',
        role: 'dev',
        status: 'offline',
      };

      render(<AgentWorkspace agent={agent} />);

      const workspace = screen.getByRole('article');
      expect(workspace).toHaveAttribute('title', 'Dex - Offline');
    });
  });

  describe('Status Transitions', () => {
    it('should transition from offline to online', async () => {
      const agent: Agent = {
        id: 'dev-1',
        name: 'Dex',
        role: 'dev',
        status: 'offline',
      };

      const { rerender } = render(<AgentWorkspace agent={agent} />);

      // Initially offline
      expect(screen.getByLabelText('Agent is offline')).toBeInTheDocument();

      // Update to online
      agent.status = 'online';
      rerender(<AgentWorkspace agent={agent} />);

      // Should now be online
      await waitFor(() => {
        expect(screen.getByLabelText('Agent is online')).toBeInTheDocument();
      });
    });

    it('should transition from online to offline', async () => {
      const agent: Agent = {
        id: 'dev-1',
        name: 'Dex',
        role: 'dev',
        status: 'online',
      };

      const { rerender } = render(<AgentWorkspace agent={agent} />);

      // Initially online
      expect(screen.getByLabelText('Agent is online')).toBeInTheDocument();

      // Update to offline
      agent.status = 'offline';
      rerender(<AgentWorkspace agent={agent} />);

      // Should now be offline
      await waitFor(() => {
        expect(screen.getByLabelText('Agent is offline')).toBeInTheDocument();
      });
    });
  });

  describe('Multiple Agents', () => {
    it('should handle multiple agents with independent statuses', () => {
      const agentOnline: Agent = {
        id: 'dev-1',
        name: 'Dex',
        role: 'dev',
        status: 'online',
      };

      const agentOffline: Agent = {
        id: 'qa-1',
        name: 'Quinn',
        role: 'qa',
        status: 'offline',
      };

      const { container: container1 } = render(<AgentWorkspace agent={agentOnline} />);
      const { container: container2 } = render(<AgentWorkspace agent={agentOffline} />);

      // First agent should be online
      expect(container1.querySelector('.bg-status-online')).toBeInTheDocument();

      // Second agent should be offline
      expect(container2.querySelector('.bg-status-offline')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have aria-live for status announcements', () => {
      const agent: Agent = {
        id: 'dev-1',
        name: 'Dex',
        role: 'dev',
        status: 'online',
      };

      render(<AgentWorkspace agent={agent} />);

      const workspace = screen.getByRole('article');
      expect(workspace).toHaveAttribute('aria-live', 'polite');
    });

    it('should respect prefers-reduced-motion', () => {
      const agent: Agent = {
        id: 'dev-1',
        name: 'Dex',
        role: 'dev',
        status: 'online',
      };

      const { container } = render(<AgentWorkspace agent={agent} />);

      // Check for motion-reduce class
      const motionReduceElements = container.querySelectorAll('.motion-reduce\\:transition-none');
      expect(motionReduceElements.length).toBeGreaterThan(0);
    });
  });
});

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AgentWorkspace } from './AgentWorkspace';
import type { Agent } from '@virtual-office/shared';

describe('AgentWorkspace', () => {
  it('should render agent with offline status', () => {
    const agent: Agent = {
      id: 'dev-1',
      name: 'Dex',
      role: 'dev',
      status: 'offline',
    };

    render(<AgentWorkspace agent={agent} />);

    expect(screen.getByText('Dex')).toBeInTheDocument();
    expect(screen.getByText('dev')).toBeInTheDocument();
    expect(screen.getByLabelText(/Dex workspace - offline/i)).toBeInTheDocument();
  });

  it('should render agent with online status', () => {
    const agent: Agent = {
      id: 'qa-1',
      name: 'Quinn',
      role: 'qa',
      status: 'online',
    };

    render(<AgentWorkspace agent={agent} />);

    expect(screen.getByText('Quinn')).toBeInTheDocument();
    expect(screen.getByText('qa')).toBeInTheDocument();
    expect(screen.getByLabelText(/Quinn workspace - online/i)).toBeInTheDocument();
  });

  it('should display correct icon for each role', () => {
    const agentDev: Agent = { id: 'dev-1', name: 'Dex', role: 'dev', status: 'offline' };
    const agentQA: Agent = { id: 'qa-1', name: 'Quinn', role: 'qa', status: 'offline' };

    const { rerender } = render(<AgentWorkspace agent={agentDev} />);
    // Icon appears in header and potentially in chair (when online), so use getAllByText
    expect(screen.getAllByText('💻').length).toBeGreaterThanOrEqual(1);

    rerender(<AgentWorkspace agent={agentQA} />);
    expect(screen.getAllByText('🧪').length).toBeGreaterThanOrEqual(1);
  });

  it('should handle multi-word role names', () => {
    const agent: Agent = {
      id: 'ux-1',
      name: 'Uma',
      role: 'ux-design-expert',
      status: 'offline',
    };

    render(<AgentWorkspace agent={agent} />);
    // Role is replaced with spaces but not all hyphens become spaces in capitalize
    expect(screen.getByText(/ux design.*expert/i)).toBeInTheDocument();
  });

  it('should show activity feed in monitor when online', () => {
    const agent: Agent = {
      id: 'dev-1',
      name: 'Dex',
      role: 'dev',
      status: 'online',
    };

    render(<AgentWorkspace agent={agent} />);
    // Monitor should have terminal background when online
    const { container } = render(<AgentWorkspace agent={agent} />);
    const monitor = container.querySelector('[class*="bg-[#1e1e1e]"]');
    expect(monitor).toBeInTheDocument();
  });

  it('should show standby monitor when offline', () => {
    const agent: Agent = {
      id: 'dev-1',
      name: 'Dex',
      role: 'dev',
      status: 'offline',
    };

    const { container } = render(<AgentWorkspace agent={agent} />);
    // Monitor should show MonitorDot icon when offline
    const monitorIcon = container.querySelector('svg.lucide-monitor-dot');
    expect(monitorIcon).toBeInTheDocument();
  });
});

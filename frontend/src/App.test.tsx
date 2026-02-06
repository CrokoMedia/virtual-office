import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';
import { useWebSocketStore } from './store/websocket';

// Mock WebSocket client
vi.mock('./services/websocket', () => ({
  getWebSocketClient: vi.fn(() => ({
    connect: vi.fn(),
    disconnect: vi.fn(),
    subscribeToProject: vi.fn(),
    getConnectionStatus: vi.fn(() => 'connecting'),
  })),
}));

describe('App', () => {
  beforeEach(() => {
    // Reset store before each test
    useWebSocketStore.getState().reset();
  });

  it('renders loading state initially', () => {
    render(<App />);
    expect(screen.getByText(/connecting to virtual office backend/i)).toBeInTheDocument();
  });

  it('has proper connection status flow', () => {
    render(<App />);

    // Initial state should be connecting (set by useEffect)
    expect(useWebSocketStore.getState().connectionStatus).toBe('connecting');
  });
});

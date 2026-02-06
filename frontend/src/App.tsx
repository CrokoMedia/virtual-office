import { useEffect, useCallback } from 'react';
import { OfficeView } from './components/OfficeView';
import { LoadingState, ErrorState } from './components/ConnectionStatus';
import { useWebSocketStore } from './store/websocket';
import { getWebSocketClient } from './services/websocket';

function App() {
  const connectionStatus = useWebSocketStore((state) => state.connectionStatus);
  const error = useWebSocketStore((state) => state.error);
  const setConnectionStatus = useWebSocketStore((state) => state.setConnectionStatus);
  const setError = useWebSocketStore((state) => state.setError);
  const setAIOSConnected = useWebSocketStore((state) => state.setAIOSConnected);
  const updateAgentStatus = useWebSocketStore((state) => state.updateAgentStatus);
  const setCurrentProject = useWebSocketStore((state) => state.setCurrentProject);
  const addActivity = useWebSocketStore((state) => state.addActivity);

  const connect = useCallback(() => {
    setConnectionStatus('connecting');
    setError(null);

    const wsClient = getWebSocketClient(
      import.meta.env.VITE_WS_URL || 'http://localhost:3001'
    );

    wsClient.connect({
      onConnect: () => {
        console.log('✅ Connected to Virtual Office backend');
        setConnectionStatus('connected');

        // Subscribe to default project
        const projectId = 'default-project';
        setCurrentProject(projectId);
        wsClient.subscribeToProject(projectId);
      },

      onDisconnect: () => {
        console.log('❌ Disconnected from backend');
        setConnectionStatus('disconnected');
      },

      onError: (err) => {
        console.error('WebSocket error:', err);
        setConnectionStatus('error');
        setError(err);
      },

      onAIOSStatus: (data) => {
        console.log('AIOS Status:', data);
        setAIOSConnected(data.connected);
      },

      onAgentStatusUpdate: (data) => {
        console.log('Agent status update:', data);
        updateAgentStatus(data.agent_id, data.status);
      },

      onAgentActivity: (data) => {
        console.log('Agent activity:', data);
        addActivity(data);
      },

      onInitialState: (data) => {
        console.log('Initial state received:', data);
        // Update agents from initial state
        data.agents.forEach((agent) => {
          updateAgentStatus(agent.id, agent.status);
        });
      },
    });
  }, [
    setConnectionStatus,
    setError,
    setAIOSConnected,
    updateAgentStatus,
    setCurrentProject,
    addActivity,
  ]);

  useEffect(() => {
    // Connect on mount
    connect();

    // Cleanup on unmount
    return () => {
      const wsClient = getWebSocketClient();
      wsClient.disconnect();
    };
  }, [connect]);

  // Render based on connection status
  if (connectionStatus === 'connecting') {
    return <LoadingState message="Connecting to Virtual Office backend..." />;
  }

  if (connectionStatus === 'error') {
    return <ErrorState error={error} onRetry={connect} />;
  }

  if (connectionStatus === 'disconnected') {
    return (
      <ErrorState
        message="Connection lost. Please check if the backend is running."
        onRetry={connect}
      />
    );
  }

  // Connected - show office view
  return <OfficeView />;
}

export default App;

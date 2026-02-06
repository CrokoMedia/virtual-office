import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { AIOSConnector, AIOSEvent } from './aios-connector.js';
import { ProjectScanner } from './project-scanner.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
  pingTimeout: 60000,
  pingInterval: 25000,
});

// Initialize AIOS Connector and Project Scanner
const aiosConnector = new AIOSConnector();
const projectScanner = new ProjectScanner();

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'virtual-office-backend',
    aiosConnected: aiosConnector.getConnectionStatus(),
    aiosInstances: aiosConnector.getInstances().length,
  });
});

// Project discovery endpoints
app.post('/api/projects/scan', async (req, res) => {
  try {
    const { directory, recursive = true, maxDepth = 3 } = req.body;

    if (!directory) {
      return res.status(400).json({ error: 'Directory path is required' });
    }

    const projects = await projectScanner.scanDirectory(directory, recursive, maxDepth);

    res.json({
      success: true,
      directory,
      projectsFound: projects.length,
      projects,
    });
  } catch (error) {
    console.error('Error scanning directory:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to scan directory',
    });
  }
});

app.post('/api/projects/validate', async (req, res) => {
  try {
    const { path } = req.body;

    if (!path) {
      return res.status(400).json({ error: 'Project path is required' });
    }

    const validation = await projectScanner.validateProject(path);

    res.json({
      success: true,
      path,
      ...validation,
    });
  } catch (error) {
    console.error('Error validating project:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to validate project',
    });
  }
});

// AIOS event handling - broadcast to WebSocket clients
aiosConnector.on('aios_event', (event: AIOSEvent) => {
  console.log(`📡 AIOS Event received:`, event);

  // Broadcast to all clients subscribed to this project
  const room = `project:${event.project_id}`;

  // Map AIOS events to WebSocket messages
  switch (event.type) {
    case 'agent_activated':
    case 'agent_deactivated':
      io.to(room).emit('agent_status_update', {
        type: 'agent_status_update',
        agent_id: event.agent_id,
        project_id: event.project_id,
        status: event.type === 'agent_activated' ? 'online' : 'offline',
        timestamp: event.timestamp,
        metadata: event.metadata,
      });
      break;

    case 'task_started':
    case 'task_completed':
    case 'tool_call':
    case 'file_operation':
      io.to(room).emit('agent_activity', {
        type: 'agent_activity',
        agent_id: event.agent_id,
        project_id: event.project_id,
        activity_type: event.type === 'tool_call' ? 'tool_call' : event.type === 'file_operation' ? 'file_operation' : 'command',
        content: event.metadata?.description || event.type,
        timestamp: event.timestamp,
        file_path: event.metadata?.file_path,
        metadata: event.metadata,
      });
      break;
  }
});

aiosConnector.on('connected', (instance) => {
  console.log(`✅ AIOS Connector connected to instance: ${instance.id}`);
  // Notify all clients about AIOS connection
  io.emit('aios_connected', { instance_id: instance.id });
});

aiosConnector.on('disconnected', () => {
  console.log(`❌ AIOS Connector disconnected`);
  // Notify all clients about AIOS disconnection
  io.emit('aios_disconnected', {});
});

aiosConnector.on('error', ({ instance, error }) => {
  console.error(`AIOS Connector error for instance ${instance.id}:`, error);
});

aiosConnector.on('max_retries_reached', (instance) => {
  console.error(`Max retries reached for AIOS instance: ${instance.id}`);
  // Notify clients that AIOS connection failed
  io.emit('aios_connection_failed', { instance_id: instance.id });
});

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);

  // Send AIOS connection status on connect
  socket.emit('aios_status', {
    connected: aiosConnector.getConnectionStatus(),
    instances: aiosConnector.getInstances(),
  });

  socket.on('subscribe_project', ({ projectId }) => {
    console.log(`Client ${socket.id} subscribed to project: ${projectId}`);
    socket.join(`project:${projectId}`);

    // Send initial state
    socket.emit('initial_state', {
      projectId,
      agents: [],
      activities: [],
    });
  });

  socket.on('unsubscribe_project', ({ projectId }) => {
    console.log(`Client ${socket.id} unsubscribed from project: ${projectId}`);
    socket.leave(`project:${projectId}`);
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, async () => {
  console.log(`🚀 Virtual Office Backend running on port ${PORT}`);
  console.log(`   HTTP: http://localhost:${PORT}`);
  console.log(`   WebSocket: ws://localhost:${PORT}`);

  // Connect to AIOS instances
  try {
    await aiosConnector.connect();
  } catch (error) {
    console.error('Failed to connect to AIOS instances:', error);
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  aiosConnector.disconnect();
  httpServer.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

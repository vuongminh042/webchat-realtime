import mongoose from 'mongoose';

const DATABASE_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getHealthStatus() {
  return {
    status: mongoose.connection.readyState === 1 ? 'ok' : 'degraded',
    database: DATABASE_STATES[mongoose.connection.readyState] || 'unknown',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  };
}

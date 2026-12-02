import { deleteUser, getDashboardStats, listUsers } from './admin.service.js';

export async function getUsers(_request, response, next) {
  try {
    response.json({ success: true, data: await listUsers() });
  } catch (error) {
    next(error);
  }
}

export async function getStats(_request, response, next) {
  try {
    response.json({ success: true, data: await getDashboardStats() });
  } catch (error) {
    next(error);
  }
}

export async function removeUser(request, response, next) {
  try {
    const user = await deleteUser(request.params.userId);
    const socketServer = request.app.get('socketServer');
    socketServer?.to(`user:${user.id}`).emit('auth:account-deleted');
    socketServer?.in(`user:${user.id}`).disconnectSockets(true);
    response.json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
}

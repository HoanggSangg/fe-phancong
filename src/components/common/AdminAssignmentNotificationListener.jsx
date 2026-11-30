import { isSuperAdmin } from '../../utils/permissions';
import { useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useQueryClient } from '@tanstack/react-query';
import { getSocket } from '../../config/socket';
import { invalidateWorkerJobCaches } from '../../lib/carCache';

const AdminAssignmentNotificationListener = () => {
  const { user, loading } = useAuth();
  const queryClient = useQueryClient();
  const seen = useRef(new Set());
  const userId = user?._id || user?.id;

  useEffect(() => {
    if (loading || !isSuperAdmin(user?.role)) return undefined;
    const socket = getSocket();
    const receive = (payload) => {
      if (!payload?.id || seen.current.has(payload.id)) return;
      seen.current.add(payload.id);
      if (seen.current.size > 100) seen.current.delete(seen.current.values().next().value);
      invalidateWorkerJobCaches();
      queryClient.invalidateQueries({ queryKey: ['admin-notifications', userId] });
    };
    const refresh = () => {
      invalidateWorkerJobCaches();
      queryClient.invalidateQueries({ queryKey: ['admin-notifications', userId] });
    };
    socket.on('assignments:saved', receive);
    socket.on('connect', refresh);
    return () => {
      socket.off('assignments:saved', receive);
      socket.off('connect', refresh);
    };
  }, [loading, userId, user?.role, queryClient]);
  return null;
};

export default AdminAssignmentNotificationListener;

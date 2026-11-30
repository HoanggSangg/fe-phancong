import { isSuperAdmin } from '../../utils/permissions';
import { useEffect, useState } from 'react';
import {
  Alert, Badge, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, IconButton, Pagination, Paper, Stack, Tooltip, Typography, useMediaQuery, useTheme,
} from '@mui/material';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import CloseIcon from '@mui/icons-material/Close';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { useAuth } from '../../context/AuthContext';
import { api } from '../apis/axios';
import {
  enableAdminWebPush, getAdminPushSubscription, isAdminPushSupported, syncAdminPushSubscription,
} from '../../utils/adminWebPush';

const AdminNotificationCenter = ({ sx }) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushLoading, setPushLoading] = useState(false);
  const [pushError, setPushError] = useState('');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const userId = user?._id || user?.id;
  const supported = isAdminPushSupported();

  useEffect(() => {
    let active = true;
    setPushEnabled(false);
    if (!isSuperAdmin(user?.role) || !supported) return undefined;
    getAdminPushSubscription().then(async (subscription) => {
      if (!subscription) return;
      await syncAdminPushSubscription(subscription);
      if (active) setPushEnabled(true);
    }).catch(() => {});
    return () => { active = false; };
  }, [userId, user?.role, supported]);

  const query = useQuery({
    queryKey: ['admin-notifications', userId, page],
    queryFn: async () => (await api.get('/push/notifications', { params: { page } })).data,
    enabled: isSuperAdmin(user?.role),
    staleTime: 15000,
    refetchInterval: 60000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });
  const markRead = useMutation({
    mutationFn: (id) => api.patch(id === 'all'
      ? '/push/notifications/read-all' : `/push/notifications/${encodeURIComponent(id)}/read`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-notifications', userId] }),
  });
  if (!isSuperAdmin(user?.role)) return null;
  const unread = query.data?.unreadCount || 0;

  const enablePush = async () => {
    setPushLoading(true);
    setPushError('');
    try { await enableAdminWebPush(); setPushEnabled(true); }
    catch (error) { setPushError(error.response?.data?.message || error.message); }
    finally { setPushLoading(false); }
  };
  const openCar = async (item) => {
    try {
      if (!item.readAt) await markRead.mutateAsync(item.eventId);
      setOpen(false);
      navigate(`/cars/manage?openCar=1&carId=${encodeURIComponent(String(item.car))}`);
    } catch { /* Display the error inside the notification list. */ }
  };

  return (
    <>
      <Tooltip title={`Thông báo phân công · ${unread} chưa đọc`}>
        <IconButton color="inherit" sx={sx} aria-label={`Thông báo phân công, ${unread} chưa đọc`}
          onClick={() => { setOpen(true); markRead.reset(); query.refetch(); }}>
          <Badge badgeContent={unread} color="error" max={99}><NotificationsOutlinedIcon /></Badge>
        </IconButton>
      </Tooltip>
      <Dialog open={open} onClose={() => setOpen(false)} fullScreen={isMobile} fullWidth maxWidth="sm">
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <NotificationsOutlinedIcon color="primary" />
          <Typography component="span" variant="h6" sx={{ flex: 1 }}>Thông báo phân công</Typography>
          <IconButton aria-label="Đóng thông báo" onClick={() => setOpen(false)}><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">{unread} chưa đọc · {query.data?.total || 0} thông báo</Typography>
            <Button size="small" disabled={!unread || markRead.isPending} onClick={() => markRead.mutate('all')}>Đọc tất cả</Button>
          </Box>
          {pushEnabled ? <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>Đã bật thông báo hệ thống trên thiết bị này</Typography>
            : supported ? <Button size="small" disabled={pushLoading} onClick={enablePush} sx={{ mb: 2 }}>{pushLoading ? 'Đang đăng ký...' : 'Cho phép thông báo trên thiết bị'}</Button>
              : <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>Để nhận thông báo hệ thống, dùng HTTPS; với iPhone, mở web từ Màn hình chính.</Typography>}
          {(query.isError || markRead.isError || pushError) && <Alert severity="error" sx={{ mb: 2 }}>{pushError || markRead.error?.response?.data?.message || query.error?.response?.data?.message || 'Không cập nhật được thông báo. Vui lòng thử lại.'}</Alert>}
          {query.isLoading ? <Box sx={{ textAlign: 'center', py: 4 }}><CircularProgress size={28} /></Box> : (
            <Stack spacing={1.5}>
              {(query.data?.items || []).map((item) => (
                <Paper key={item.eventId} variant="outlined" sx={{ p: 1.5, bgcolor: item.readAt ? 'background.paper' : 'action.hover', borderLeft: item.readAt ? undefined : '3px solid', borderLeftColor: 'primary.main' }}>
                  <Typography variant="subtitle2" fontWeight={item.readAt ? 500 : 700}>{item.title}</Typography>
                  <Typography variant="body2" sx={{ mt: 0.5, overflowWrap: 'anywhere' }}>{item.body}</Typography>
                  <Typography variant="caption" color="text.secondary">{dayjs(item.createdAt).format('DD/MM/YYYY HH:mm')} · {item.readAt ? 'Đã đọc' : 'Chưa đọc'}</Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                    <Button size="small" variant="outlined" disabled={markRead.isPending} onClick={() => openCar(item)}>Xem xe</Button>
                    {!item.readAt && <Button size="small" disabled={markRead.isPending} onClick={() => markRead.mutate(item.eventId)}>Đánh dấu đã đọc</Button>}
                  </Stack>
                </Paper>
              ))}
              {!query.isError && !query.data?.items?.length && <Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>Chưa có thông báo</Typography>}
              {(query.data?.totalPages || 1) > 1 && <Pagination count={query.data.totalPages} page={page} onChange={(_, value) => setPage(value)} sx={{ alignSelf: 'center' }} />}
            </Stack>
          )}
        </DialogContent>
        <DialogActions><Button onClick={() => query.refetch()} disabled={query.isFetching}>Tải lại</Button><Button onClick={() => setOpen(false)}>Đóng</Button></DialogActions>
      </Dialog>
    </>
  );
};

export default AdminNotificationCenter;

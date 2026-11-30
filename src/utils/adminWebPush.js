import { api } from '../components/apis/axios';

export const isAdminPushSupported = () => typeof window !== 'undefined'
  && window.isSecureContext && 'Notification' in window
  && 'serviceWorker' in navigator && 'PushManager' in window;

const keyBytes = (key) => {
  const base64 = key.replace(/-/g, '+').replace(/_/g, '/');
  const raw = window.atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
};

export const getAdminPushSubscription = async () => {
  if (!isAdminPushSupported()) return null;
  const registration = await navigator.serviceWorker.getRegistration('/');
  return registration?.pushManager.getSubscription() || null;
};

export const syncAdminPushSubscription = async (subscription, expectedKey) => {
  const publicKey = expectedKey || (await api.get('/push/public-key')).data.publicKey;
  const currentKey = subscription.options.applicationServerKey;
  if (currentKey && String(new Uint8Array(currentKey)) !== String(keyBytes(publicKey))) {
    throw new Error('Khóa thông báo đã thay đổi. Hãy bật lại thông báo trên thiết bị này.');
  }
  return api.post('/push/subscriptions', subscription.toJSON());
};

export const enableAdminWebPush = async () => {
  if (!isAdminPushSupported()) throw new Error('Thiết bị cần HTTPS và hỗ trợ Web Push. Trên iPhone, hãy thêm web vào Màn hình chính rồi mở từ biểu tượng đó.');
  // Must be called directly from a user click, before awaiting network requests.
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('Bạn chưa cho phép trình duyệt gửi thông báo.');
  const { data } = await api.get('/push/public-key');
  if (!data.publicKey) throw new Error('Backend chưa có khóa Web Push.');
  await navigator.serviceWorker.register('/push-sw.js', { scope: '/' });
  let timer;
  const registration = await Promise.race([
    navigator.serviceWorker.ready,
    new Promise((_, reject) => { timer = window.setTimeout(() => reject(new Error('Chưa khởi tạo được thông báo. Hãy tải lại trang và thử lại.')), 15000); }),
  ]).finally(() => window.clearTimeout(timer));
  const applicationServerKey = keyBytes(data.publicKey);
  let subscription = await registration.pushManager.getSubscription();
  if (subscription?.options.applicationServerKey
    && String(new Uint8Array(subscription.options.applicationServerKey)) !== String(applicationServerKey)) {
    await api.delete('/push/subscriptions', { data: { endpoint: subscription.endpoint } });
    await subscription.unsubscribe();
    subscription = null;
  }
  subscription ||= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
  await syncAdminPushSubscription(subscription, data.publicKey);
  await registration.showNotification('Đã bật thông báo phân công', {
    body: 'Thông báo lưu phân công sẽ xuất hiện tại đây, kể cả khi bạn đóng web.',
    tag: 'assignment-push-enabled',
    data: { url: '/cars/manage' },
  }).catch(() => {});
  return subscription;
};

export const disableAdminWebPush = async () => {
  const subscription = await getAdminPushSubscription();
  if (!subscription) return;
  await api.delete('/push/subscriptions', { data: { endpoint: subscription.endpoint } });
  await subscription.unsubscribe();
};

// Unsubscribe locally immediately on logout, even when the backend is unavailable.
export const clearAdminWebPush = async () => {
  const subscription = await getAdminPushSubscription();
  if (subscription) await subscription.unsubscribe();
};

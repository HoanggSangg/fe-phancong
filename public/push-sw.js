/* global clients */
self.addEventListener('push', (event) => {
  let payload = {};
  try { payload = event.data?.json() || {}; } catch { /* Show a generic message. */ }
  event.waitUntil(self.registration.showNotification(payload.title || 'Thông báo phân công', {
    body: payload.body || 'Có cập nhật phân công sửa chữa mới.',
    tag: payload.id || 'assignment-saved',
    requireInteraction: true,
    icon: 'https://res.cloudinary.com/drbjrsm0s/image/upload/v1745463450/logo_ulbaie.png',
    data: { url: payload.url || '/cars/manage' },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const target = new URL(event.notification.data?.url || '/cars/manage', self.location.origin);
    if (target.origin !== self.location.origin) return;
    const windows = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if (new URL(client.url).origin === target.origin) {
        await client.navigate(target.href);
        return client.focus();
      }
    }
    return clients.openWindow(target.href);
  })());
});

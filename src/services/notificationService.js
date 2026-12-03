import { api } from '@/lib/axios';

export async function listNotifications() {
  const { data } = await api.get('/notifications');
  return data.data.notifications;
}

export async function markNotificationRead(id) {
  await api.patch(`/notifications/${id}/read`);
}

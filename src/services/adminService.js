import { api } from '@/lib/axios';

export async function getAdminDashboard() {
  const { data } = await api.get('/admin/dashboard');
  return data.data;
}

export async function listAdminUsers(params) {
  const { data } = await api.get('/admin/users', { params });
  return { users: data.data.users, meta: data.meta };
}

export async function setUserStatus({ id, status }) {
  const { data } = await api.patch(`/admin/users/${id}/status`, { status });
  return data.data.user;
}

export async function listAdminAnnouncements() {
  const { data } = await api.get('/admin/announcements');
  return data.data.announcements;
}

export async function createAnnouncement(payload) {
  const { data } = await api.post('/admin/announcements', payload);
  return data.data.announcement;
}

export async function publishAnnouncement({ id, publish }) {
  const { data } = await api.patch(`/admin/announcements/${id}/publish`, { publish });
  return data.data.announcement;
}

export async function getAdminSettings() {
  const { data } = await api.get('/admin/settings');
  return data.data.settings;
}

export async function updateAdminSettings(payload) {
  const { data } = await api.patch('/admin/settings', payload);
  return data.data.settings;
}

export async function listAuditLogs(params) {
  const { data } = await api.get('/admin/audit-logs', { params });
  return { logs: data.data.logs, meta: data.meta };
}

export async function createGlobalCategory(payload) {
  const { data } = await api.post('/admin/categories', payload);
  return data.data.category;
}

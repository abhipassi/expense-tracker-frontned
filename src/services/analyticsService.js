import { api } from '@/lib/axios';

export async function getDashboard(params) {
  const { data } = await api.get('/analytics/dashboard', { params });
  return data.data;
}

export async function getByCategory(params) {
  const { data } = await api.get('/analytics/by-category', { params });
  return data.data.rows;
}

export async function getTrends(params) {
  const { data } = await api.get('/analytics/trends', { params });
  return data.data.rows;
}

export async function getByItem(params) {
  const { data } = await api.get('/analytics/by-item', { params });
  return data.data.rows;
}

export async function getByAccount(params) {
  const { data } = await api.get('/analytics/by-account', { params });
  return data.data.rows;
}

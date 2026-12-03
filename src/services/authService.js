import { api } from '@/lib/axios';

export async function registerRequest(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data.data.user;
}

export async function loginRequest(payload) {
  const { data } = await api.post('/auth/login', payload);
  return data.data.user;
}

export async function logoutRequest() {
  await api.post('/auth/logout');
}

export async function getMeRequest() {
  const { data } = await api.get('/auth/me');
  return data.data.user;
}

export async function forgotPasswordRequest(payload) {
  const { data } = await api.post('/auth/forgot-password', payload);
  return data.message;
}

export async function resetPasswordRequest(payload) {
  const { data } = await api.post('/auth/reset-password', payload);
  return data.message;
}

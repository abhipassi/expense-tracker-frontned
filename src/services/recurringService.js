import { api } from '@/lib/axios';

export async function listRecurring() {
  const { data } = await api.get('/recurring-transactions');
  return data.data.recurring;
}

export async function createRecurring(payload) {
  const { data } = await api.post('/recurring-transactions', payload);
  return data.data.recurring;
}

export async function updateRecurring({ id, ...payload }) {
  const { data } = await api.patch(`/recurring-transactions/${id}`, payload);
  return data.data.recurring;
}

export async function pauseRecurring(id) {
  await api.post(`/recurring-transactions/${id}/pause`);
}

export async function resumeRecurring(id) {
  await api.post(`/recurring-transactions/${id}/resume`);
}

export async function cancelRecurring(id) {
  await api.post(`/recurring-transactions/${id}/cancel`);
}

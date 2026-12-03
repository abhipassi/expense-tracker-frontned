import { api } from '@/lib/axios';

export async function listBudgets(month) {
  const { data } = await api.get('/budgets', { params: { month } });
  return data.data.budgets;
}

export async function createBudget(payload) {
  const { data } = await api.post('/budgets', payload);
  return data.data.budget;
}

export async function updateBudget({ id, ...payload }) {
  const { data } = await api.patch(`/budgets/${id}`, payload);
  return data.data.budget;
}

export async function deleteBudget(id) {
  await api.delete(`/budgets/${id}`);
}

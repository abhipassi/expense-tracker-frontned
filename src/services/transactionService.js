import { api } from '@/lib/axios';

export async function listTransactions(params) {
  const { data } = await api.get('/transactions', { params });
  return { transactions: data.data.transactions, meta: data.meta };
}

export async function createTransaction(payload) {
  const { data } = await api.post('/transactions', payload);
  return data.data.transaction;
}

export async function updateTransaction({ id, ...payload }) {
  const { data } = await api.patch(`/transactions/${id}`, payload);
  return data.data.transaction;
}

export async function deleteTransaction(id) {
  await api.delete(`/transactions/${id}`);
}

export async function duplicateTransaction(id) {
  const { data } = await api.post(`/transactions/${id}/duplicate`);
  return data.data.transaction;
}

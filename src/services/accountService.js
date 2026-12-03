import { api } from '@/lib/axios';

export async function listAccounts() {
  const { data } = await api.get('/accounts');
  return data.data.accounts;
}

export async function createAccount(payload) {
  const { data } = await api.post('/accounts', payload);
  return data.data.account;
}

export async function updateAccount({ id, ...payload }) {
  const { data } = await api.patch(`/accounts/${id}`, payload);
  return data.data.account;
}

export async function archiveAccount(id) {
  await api.delete(`/accounts/${id}`);
}

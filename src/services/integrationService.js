import { api } from '@/lib/axios';

export async function listTokens() {
  const { data } = await api.get('/integrations/tokens');
  return data.data.tokens;
}

export async function createToken(payload) {
  const { data } = await api.post('/integrations/tokens', payload);
  return data.data; // { token, rawToken }
}

export async function revokeToken(id) {
  await api.delete(`/integrations/tokens/${id}`);
}

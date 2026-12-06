import { api } from '@/lib/axios';

export async function listCategories(type) {
  const { data } = await api.get('/categories', { params: type ? { type } : {} });
  return data.data.categories;
}

export async function createCategory(payload) {
  const { data } = await api.post('/categories', payload);
  return data.data.category;
}

export async function updateCategory({ id, ...payload }) {
  const { data } = await api.patch(`/categories/${id}`, payload);
  return data.data.category;
}

export async function archiveCategory(id) {
  await api.delete(`/categories/${id}`);
}

export async function setCategoryVisibility({ id, hidden }) {
  await api.patch(`/categories/${id}/visibility`, { hidden });
}

export async function listCategoryItems(categoryId) {
  const { data } = await api.get(`/category-items/by-category/${categoryId}`);
  return data.data;
}

export async function createCategoryItem(payload) {
  const { data } = await api.post('/category-items', payload);
  return data.data.item;
}

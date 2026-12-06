'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  listCategories,
  createCategory,
  updateCategory,
  archiveCategory,
  setCategoryVisibility,
  listCategoryItems,
  createCategoryItem,
} from '@/services/categoryService';

export function useCategories(type) {
  return useQuery({ queryKey: ['categories', type], queryFn: () => listCategories(type) });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createCategory, onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }) });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: updateCategory, onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }) });
}

export function useArchiveCategory() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: archiveCategory, onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }) });
}

export function useSetCategoryVisibility() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: setCategoryVisibility, onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }) });
}

export function useCategoryItems(categoryId) {
  return useQuery({
    queryKey: ['category-items', categoryId],
    queryFn: () => listCategoryItems(categoryId),
    enabled: !!categoryId,
  });
}

export function useCreateCategoryItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createCategoryItem,
    onSuccess: (_result, variables) => qc.invalidateQueries({ queryKey: ['category-items', variables.categoryId] }),
  });
}

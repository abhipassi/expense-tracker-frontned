'use client';

import { useQuery } from '@tanstack/react-query';
import { getDashboard, getByCategory, getTrends, getByItem, getByAccount } from '@/services/analyticsService';

export function useDashboardAnalytics(params) {
  return useQuery({ queryKey: ['analytics', 'dashboard', params], queryFn: () => getDashboard(params) });
}

export function useCategoryBreakdown(params, options = {}) {
  return useQuery({ queryKey: ['analytics', 'by-category', params], queryFn: () => getByCategory(params), ...options });
}

export function useTrends(params, options = {}) {
  return useQuery({ queryKey: ['analytics', 'trends', params], queryFn: () => getTrends(params), ...options });
}

export function useItemBreakdown(params, options = {}) {
  return useQuery({ queryKey: ['analytics', 'by-item', params], queryFn: () => getByItem(params), ...options });
}

export function useAccountBreakdown(params, options = {}) {
  return useQuery({ queryKey: ['analytics', 'by-account', params], queryFn: () => getByAccount(params), ...options });
}

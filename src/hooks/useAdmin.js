'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAdminDashboard,
  listAdminUsers,
  setUserStatus,
  listAdminAnnouncements,
  createAnnouncement,
  publishAnnouncement,
  getAdminSettings,
  updateAdminSettings,
  listAuditLogs,
  createGlobalCategory,
} from '@/services/adminService';

export function useAdminDashboard() {
  return useQuery({ queryKey: ['admin', 'dashboard'], queryFn: getAdminDashboard });
}

export function useAdminUsers(params) {
  return useQuery({ queryKey: ['admin', 'users', params], queryFn: () => listAdminUsers(params) });
}

export function useSetUserStatus() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: setUserStatus, onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'users'] }) });
}

export function useAdminAnnouncements() {
  return useQuery({ queryKey: ['admin', 'announcements'], queryFn: listAdminAnnouncements });
}

export function useCreateAnnouncement() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createAnnouncement, onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'announcements'] }) });
}

export function usePublishAnnouncement() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: publishAnnouncement, onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'announcements'] }) });
}

export function useAdminSettings() {
  return useQuery({ queryKey: ['admin', 'settings'], queryFn: getAdminSettings });
}

export function useUpdateAdminSettings() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: updateAdminSettings, onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'settings'] }) });
}

export function useAuditLogs(params) {
  return useQuery({ queryKey: ['admin', 'audit-logs', params], queryFn: () => listAuditLogs(params) });
}

export function useCreateGlobalCategory() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createGlobalCategory, onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }) });
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSQLiteContext } from 'expo-sqlite';
import {
  executeLocalRackTransaction,
  getLocalAssets,
  getLocalLogs,
  getLocalRacks,
  seedDemoData,
  updateLocalAssetStatus,
} from '@/database/sqlite';
import { useAuth } from '@/hooks/useAuth';
import { getApiClient } from '@/services/api';
import type { Asset, AssetStatus, OperationLog, Rack } from '@/types';
import { statusMeta } from '@/utils/status';

export function useAssets() {
  const { session } = useAuth();
  const db = useSQLiteContext();
  const isOnline = session?.mode === 'online';

  return useQuery<Asset[]>({
    queryKey: ['assets', session?.mode],
    queryFn: async () => {
      if (isOnline) {
        const res = await getApiClient().get('/api/v1/assets');
        return Array.isArray(res.data) ? res.data : res.data?.data || [];
      }
      return await getLocalAssets(db);
    },
    enabled: !!session,
  });
}

export function useRacks() {
  const { session } = useAuth();
  const db = useSQLiteContext();
  const isOnline = session?.mode === 'online';

  return useQuery<Rack[]>({
    queryKey: ['racks', session?.mode],
    queryFn: async () => {
      if (isOnline) {
        const res = await getApiClient().get('/api/v1/racks');
        return Array.isArray(res.data) ? res.data : res.data?.data || [];
      }
      return await getLocalRacks(db);
    },
    enabled: !!session,
  });
}

export function useLogs() {
  const { session } = useAuth();
  const db = useSQLiteContext();
  const isOnline = session?.mode === 'online';

  return useQuery<OperationLog[]>({
    queryKey: ['logs', session?.mode],
    queryFn: async () => {
      if (isOnline) {
        const res = await getApiClient().get('/api/v1/logs');
        return Array.isArray(res.data) ? res.data : res.data?.data || [];
      }
      return await getLocalLogs(db);
    },
    enabled: !!session,
  });
}

export function useUpdateAssetStatus() {
  const { session } = useAuth();
  const db = useSQLiteContext();
  const qc = useQueryClient();
  const isOnline = session?.mode === 'online';

  return useMutation({
    mutationFn: async (params: { code: string; oldStatus: AssetStatus; newStatus: AssetStatus; actor: string }) => {
      if (isOnline) {
        await getApiClient().put(`/api/v1/assets/${encodeURIComponent(params.code)}/status`, {
          status: params.newStatus,
          actor: params.actor,
        });
        return;
      }
      const oldLabel = statusMeta(params.oldStatus).label;
      const newLabel = statusMeta(params.newStatus).label;
      await updateLocalAssetStatus(db, params.code, params.newStatus, params.actor, oldLabel, newLabel);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['assets'] });
      qc.invalidateQueries({ queryKey: ['logs'] });
    },
  });
}

export function useRackTransaction() {
  const { session } = useAuth();
  const db = useSQLiteContext();
  const qc = useQueryClient();
  const isOnline = session?.mode === 'online';

  return useMutation({
    mutationFn: async (params: {
      rackId: string;
      binCode: string;
      sku: string;
      action: 'PICK' | 'RETURN';
      actor: string;
      note: string;
    }) => {
      if (isOnline) {
        await getApiClient().post('/api/v1/rack-transactions', {
          action: params.action,
          binId: params.binCode,
          itemCode: params.sku,
          quantity: 1,
          actor: params.actor,
          note: params.note,
        });
        return;
      }
      await executeLocalRackTransaction(db, params);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['racks'] });
      qc.invalidateQueries({ queryKey: ['assets'] });
      qc.invalidateQueries({ queryKey: ['logs'] });
    },
  });
}

export function useResetDemoData() {
  const db = useSQLiteContext();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await seedDemoData(db);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['assets'] });
      qc.invalidateQueries({ queryKey: ['racks'] });
      qc.invalidateQueries({ queryKey: ['logs'] });
    },
  });
}

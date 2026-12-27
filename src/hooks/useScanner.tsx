import React, { createContext, useContext, useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { AssetDetailSheet } from '@/components/AssetDetailSheet';
import { BinDetailSheet } from '@/components/BinDetailSheet';
import { ScannerModal } from '@/components/ScannerModal';
import { useAuth } from '@/hooks/useAuth';
import { useAssets, useRacks } from '@/hooks/useData';
import { getApiClient } from '@/services/api';
import type { Asset } from '@/types';

interface ScannerContextValue {
  openScanner: (mode?: 'rack' | 'asset') => void;
  openAssetDetail: (asset: Asset) => void;
  openBinDetail: (rackId: string, binCode: string) => void;
}

const ScannerContext = createContext<ScannerContextValue | null>(null);

export function ScannerProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { session } = useAuth();
  const { data: assets = [] } = useAssets();
  const { data: racks = [] } = useRacks();

  const [scannerVisible, setScannerVisible] = useState(false);
  const [scannerMode, setScannerMode] = useState<'rack' | 'asset'>('rack');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [selectedBinRef, setSelectedBinRef] = useState<{ rackId: string; binCode: string } | null>(null);

  const openScanner = (mode: 'rack' | 'asset' = 'rack') => {
    setScannerMode(mode);
    setScannerVisible(true);
  };

  const handleCodeScanned = async (rawCode: string) => {
    const val = rawCode.trim().toUpperCase();
    for (const r of racks) {
      const foundBin = r.bins.find((b) => b.code.toUpperCase() === val);
      if (foundBin) {
        setScannerVisible(false);
        router.navigate('/(tabs)/warehouse');
        setSelectedBinRef({ rackId: r.id, binCode: foundBin.code });
        return;
      }
    }

    if (session?.mode === 'online') {
      try {
        const res = await getApiClient().get<Asset>(`/api/v1/assets/lookup/${encodeURIComponent(val)}`);
        setScannerVisible(false);
        setSelectedAsset(res.data);
        return;
      } catch {
        Alert.alert('Không tìm thấy', `Mã không có: ${val}`);
        return;
      }
    }

    const foundAsset = assets.find(
      (a) =>
        (a.fixedCode || '').toUpperCase() === val ||
        a.code.toUpperCase() === val ||
        a.serial.toUpperCase() === val
    );
    if (foundAsset) {
      setScannerVisible(false);
      setSelectedAsset(foundAsset);
      return;
    }

    Alert.alert('Không tìm thấy', `Mã không có: ${val}`);
  };

  const activeRack = selectedBinRef
    ? racks.find((r) => r.id === selectedBinRef.rackId) || null
    : null;
  const activeBin =
    activeRack && selectedBinRef
      ? activeRack.bins.find((b) => b.code === selectedBinRef.binCode) || null
      : null;

  return (
    <ScannerContext.Provider
      value={{
        openScanner,
        openAssetDetail: (asset) => setSelectedAsset(asset),
        openBinDetail: (rackId, binCode) => setSelectedBinRef({ rackId, binCode }),
      }}
    >
      {children}
      <ScannerModal
        visible={scannerVisible}
        initialMode={scannerMode}
        onClose={() => setScannerVisible(false)}
        onCodeScanned={handleCodeScanned}
      />
      <AssetDetailSheet asset={selectedAsset} onClose={() => setSelectedAsset(null)} />
      <BinDetailSheet
        rack={activeRack}
        bin={activeBin}
        onClose={() => setSelectedBinRef(null)}
      />
    </ScannerContext.Provider>
  );
}

export function useScanner(): ScannerContextValue {
  const ctx = useContext(ScannerContext);
  if (!ctx) throw new Error('useScanner must be used within ScannerProvider');
  return ctx;
}

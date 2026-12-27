import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  Barcode,
  CheckCircle2,
  Laptop,
  LayoutGrid,
  ScanLine,
  Server,
} from 'lucide-react-native';
import { KpiCard } from '@/components/KpiCard';
import { SettingsSheet } from '@/components/SettingsSheet';
import { StatusBadge } from '@/components/StatusBadge';
import { useAuth } from '@/hooks/useAuth';
import { useAssets, useRacks } from '@/hooks/useData';
import { useScanner } from '@/hooks/useScanner';
import { getApiClient } from '@/services/api';
import { Colors } from '@/theme/colors';
import { getRackStats } from '@/utils/status';

export default function DashboardScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const { openScanner, openAssetDetail, openBinDetail } = useScanner();
  const { data: assets = [], refetch: refetchAssets, isRefetching: refA } = useAssets();
  const { data: racks = [], refetch: refetchRacks, isRefetching: refR } = useRacks();

  const [handheldCode, setHandheldCode] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const displayName = session?.fullName || session?.username || 'admin';
  const initials = displayName.slice(0, 2).toUpperCase();
  const isOnline = session?.mode === 'online';

  const totalAssets = assets.length;
  const usingAssets = assets.filter((a) => a.status === 'using').length;
  let totalStock = 0;
  let lowRacks = 0;
  racks.forEach((r) => {
    const s = getRackStats(r);
    totalStock += s.totalQty;
    if (s.lowCount > 0) lowRacks++;
  });

  const handleHandheldSubmit = async () => {
    const val = handheldCode.trim().toUpperCase();
    if (!val) return;
    setHandheldCode('');

    for (const r of racks) {
      const foundBin = r.bins.find((b) => b.code.toUpperCase() === val);
      if (foundBin) {
        router.navigate('/(tabs)/warehouse');
        openBinDetail(r.id, foundBin.code);
        return;
      }
    }

    if (session?.mode === 'online') {
      try {
        const res = await getApiClient().get(`/api/v1/assets/lookup/${encodeURIComponent(val)}`);
        openAssetDetail(res.data);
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
      openAssetDetail(foundAsset);
      return;
    }
    Alert.alert('Không tìm thấy', `Mã không có: ${val}`);
  };

  const onRefresh = () => {
    refetchAssets();
    refetchRacks();
  };

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refA || refR} onRefresh={onRefresh} tintColor={Colors.brand[600]} />
        }
      >
        {/* Navy Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.brandRow}>
              <View style={styles.logoBox}>
                <Server size={20} color={Colors.white} />
              </View>
              <View>
                <Text style={styles.appTitle}>ITAsset & Rack</Text>
                <View style={styles.connRow}>
                  <View
                    style={[
                      styles.connDot,
                      { backgroundColor: isOnline ? '#34D399' : Colors.amber[400] },
                    ]}
                  />
                  <Text style={styles.connText}>
                    {isOnline ? 'Backend Online' : 'Demo Offline'}
                  </Text>
                  <Text style={styles.connText}>•</Text>
                  <Text style={styles.connUser}>{displayName}</Text>
                </View>
              </View>
            </View>

            <Pressable onPress={() => setSettingsOpen(true)} style={styles.avatarBtn}>
              <Text style={styles.avatarText}>{initials}</Text>
            </Pressable>
          </View>

          {/* 4 KPI Cards */}
          <View style={styles.kpiGrid}>
            <View style={styles.kpiRow}>
              <KpiCard
                title="Tổng tài sản IT"
                value={totalAssets}
                icon={<Laptop size={16} color={Colors.brand[300]} />}
                onPress={() => router.push({ pathname: '/(tabs)/assets', params: { status: 'all' } })}
              />
              <KpiCard
                title="Đang sử dụng"
                value={usingAssets}
                valueColor={Colors.emerald[300]}
                icon={<CheckCircle2 size={16} color={Colors.emerald[300]} />}
                onPress={() => router.push({ pathname: '/(tabs)/assets', params: { status: 'using' } })}
              />
            </View>
            <View style={styles.kpiRow}>
              <KpiCard
                title="Tồn trên kệ"
                value={totalStock}
                valueColor={Colors.sky[300]}
                icon={<LayoutGrid size={16} color={Colors.sky[300]} />}
                onPress={() => router.push({ pathname: '/(tabs)/warehouse', params: { filter: 'all' } })}
              />
              <KpiCard
                title="Kệ cần bổ sung"
                value={lowRacks}
                valueColor={Colors.amber[300]}
                icon={<AlertTriangle size={16} color={Colors.amber[300]} />}
                onPress={() => router.push({ pathname: '/(tabs)/warehouse', params: { filter: 'low' } })}
              />
            </View>
          </View>

          {/* Handheld Input + Scan QR */}
          <View style={styles.scanBar}>
            <View style={styles.handheldWrap}>
              <Barcode size={16} color={Colors.brand[300]} />
              <TextInput
                value={handheldCode}
                onChangeText={setHandheldCode}
                onSubmitEditing={handleHandheldSubmit}
                placeholder="Bắn mã Kệ / TS rồi Enter..."
                placeholderTextColor={Colors.slate[400]}
                style={styles.handheldInput}
                autoCapitalize="characters"
                returnKeyType="go"
              />
            </View>
            <Pressable onPress={() => openScanner('rack')} style={styles.scanBtn}>
              <ScanLine size={16} color={Colors.white} />
              <Text style={styles.scanBtnText}>Scan QR</Text>
            </Pressable>
          </View>
        </View>

        {/* Body */}
        <View style={styles.body}>
          {/* Kệ kho chính */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Kệ kho chính</Text>
              <Pressable onPress={() => router.navigate('/(tabs)/warehouse')}>
                <Text style={styles.sectionLink}>Xem sơ đồ</Text>
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.quickRacksRow}
            >
              {racks.map((r) => {
                const s = getRackStats(r);
                const firstBin = r.bins[0]?.code || '';
                return (
                  <Pressable
                    key={r.id}
                    onPress={() => firstBin && openBinDetail(r.id, firstBin)}
                    style={styles.quickRackCard}
                  >
                    <View style={styles.quickRackTop}>
                      <View style={styles.rackIdBadge}>
                        <Text style={styles.rackIdText}>Rack {r.id}</Text>
                      </View>
                      {s.lowCount > 0 && <View style={styles.lowDot} />}
                    </View>
                    <Text style={styles.quickRackName} numberOfLines={1}>
                      {r.name.split('—')[1]?.trim() || r.name}
                    </Text>
                    <Text style={styles.quickRackSub}>
                      {s.totalQty} món • {r.bins.length} ô
                    </Text>
                    <View style={styles.progressBg}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${s.pct}%`,
                            backgroundColor: s.lowCount > 0 ? Colors.amber[500] : Colors.brand[600],
                          },
                        ]}
                      />
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Trạng thái tài sản gần nhất */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Trạng thái tài sản gần nhất</Text>
              <Pressable onPress={() => router.navigate('/(tabs)/assets')}>
                <Text style={styles.sectionLink}>Tất cả</Text>
              </Pressable>
            </View>

            <View style={styles.latestList}>
              {assets.slice(0, 4).map((a) => (
                <Pressable
                  key={a.code}
                  onPress={() => openAssetDetail(a)}
                  style={styles.latestCard}
                >
                  <View style={styles.latestLeft}>
                    <View style={styles.latestTop}>
                      <Text style={styles.latestCode}>{a.code}</Text>
                      <Text style={styles.latestHolder}>• {a.holder}</Text>
                    </View>
                    <Text style={styles.latestName} numberOfLines={1}>
                      {a.name}
                    </Text>
                  </View>
                  <StatusBadge status={a.status} />
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      <SettingsSheet visible={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  header: {
    backgroundColor: Colors.navy,
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoBox: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: Colors.brand[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  appTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.white,
  },
  connRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  connDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  connText: {
    fontSize: 11,
    color: Colors.slate[400],
  },
  connUser: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.brand[300],
  },
  avatarBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  kpiGrid: {
    marginTop: 20,
    gap: 10,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
  },
  scanBar: {
    marginTop: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  handheldWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(15,23,42,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  handheldInput: {
    flex: 1,
    color: Colors.white,
    fontSize: 12,
    fontWeight: '600',
    padding: 0,
  },
  scanBtn: {
    backgroundColor: Colors.brand[600],
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  scanBtnText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '800',
  },
  body: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 32,
    gap: 20,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.slate[900],
  },
  sectionLink: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.brand[600],
  },
  quickRacksRow: {
    gap: 10,
    paddingBottom: 4,
  },
  quickRackCard: {
    width: 144,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.slate[100],
  },
  quickRackTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  rackIdBadge: {
    backgroundColor: Colors.brand[50],
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  rackIdText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.brand[600],
  },
  lowDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.rose[500],
  },
  quickRackName: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.slate[800],
  },
  quickRackSub: {
    fontSize: 10,
    color: Colors.slate[500],
    marginTop: 4,
  },
  progressBg: {
    width: '100%',
    height: 6,
    backgroundColor: Colors.slate[100],
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  latestList: {
    gap: 10,
  },
  latestCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.slate[100],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  latestLeft: {
    flex: 1,
    minWidth: 0,
  },
  latestTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  latestCode: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.slate[900],
  },
  latestHolder: {
    fontSize: 10,
    color: Colors.slate[400],
  },
  latestName: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.slate[700],
    marginTop: 2,
  },
});

import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ScanLine } from 'lucide-react-native';
import { RackCard } from '@/components/RackCard';
import { useRacks } from '@/hooks/useData';
import { useScanner } from '@/hooks/useScanner';
import { Colors } from '@/theme/colors';
import { getRackStats } from '@/utils/status';

export default function WarehouseScreen() {
  const params = useLocalSearchParams<{ filter?: string }>();
  const { openScanner, openBinDetail } = useScanner();
  const { data: racks = [], refetch, isRefetching } = useRacks();

  const [filter, setFilter] = useState<'all' | 'low'>('all');

  useEffect(() => {
    if (params.filter === 'all' || params.filter === 'low') {
      setFilter(params.filter);
    }
  }, [params.filter]);

  const hasLow = useMemo(
    () => racks.some((r) => getRackStats(r).lowCount > 0),
    [racks]
  );

  const filtered = useMemo(
    () => racks.filter((r) => filter === 'all' || getRackStats(r).lowCount > 0),
    [racks, filter]
  );

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.title}>Kho Kệ IT</Text>
            <Text style={styles.subtitle}>Scan QR Kệ để LẤY hoặc TRẢ về kệ</Text>
          </View>
          <Pressable onPress={() => openScanner('rack')} style={styles.scanBtn}>
            <ScanLine size={14} color={Colors.white} />
            <Text style={styles.scanBtnText}>Scan QR Kệ</Text>
          </Pressable>
        </View>

        <View style={styles.segmentWrap}>
          <Pressable
            onPress={() => setFilter('all')}
            style={[styles.segmentBtn, filter === 'all' && styles.segmentActive]}
          >
            <Text
              style={[
                styles.segmentText,
                filter === 'all' && { color: Colors.brand[600] },
              ]}
            >
              Tất cả kệ
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setFilter('low')}
            style={[styles.segmentBtn, filter === 'low' && styles.segmentActive]}
          >
            <Text
              style={[
                styles.segmentText,
                filter === 'low' && { color: Colors.rose[600] },
              ]}
            >
              Sắp hết hàng
            </Text>
            {hasLow && <View style={styles.lowDot} />}
          </Pressable>
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor={Colors.brand[600]} />
        }
        renderItem={({ item }) => (
          <RackCard rack={item} onSelectBin={openBinDetail} />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Tất cả kệ đều đủ tồn kho</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 12,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate[200],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.slate[900],
  },
  subtitle: {
    fontSize: 11,
    color: Colors.slate[500],
  },
  scanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.brand[600],
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  scanBtnText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: Colors.slate[200],
    padding: 4,
    borderRadius: 16,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  segmentActive: {
    backgroundColor: Colors.white,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.slate[600],
  },
  lowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.rose[500],
  },
  listContent: {
    padding: 16,
    gap: 12,
    paddingBottom: 32,
  },
  empty: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 12,
    color: Colors.slate[400],
  },
});

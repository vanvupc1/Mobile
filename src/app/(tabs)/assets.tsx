import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { QrCode, Search } from 'lucide-react-native';
import { AssetCard } from '@/components/AssetCard';
import { useAssets } from '@/hooks/useData';
import { useScanner } from '@/hooks/useScanner';
import { Colors } from '@/theme/colors';
import type { AssetStatus } from '@/types';

const FILTERS: { key: 'all' | AssetStatus; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'using', label: 'Đang sử dụng' },
  { key: 'maintenance', label: 'Đang bảo trì' },
  { key: 'pending', label: 'Chờ cấp phát' },
  { key: 'broken', label: 'Hỏng / Thanh lý' },
];

export default function AssetsScreen() {
  const params = useLocalSearchParams<{ status?: string }>();
  const { openScanner, openAssetDetail } = useScanner();
  const { data: assets = [], refetch, isRefetching } = useAssets();

  const [statusFilter, setStatusFilter] = useState<'all' | AssetStatus>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (params.status && ['all', 'using', 'maintenance', 'pending', 'broken'].includes(params.status)) {
      setStatusFilter(params.status as 'all' | AssetStatus);
    }
  }, [params.status]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      const matchSt = statusFilter === 'all' || a.status === statusFilter;
      const matchQ =
        !q ||
        [a.code, a.name, a.serial, a.hostname, a.holder, a.rackLoc].some((f) =>
          (f || '').toLowerCase().includes(q)
        );
      return matchSt && matchQ;
    });
  }, [assets, statusFilter, search]);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.title}>Tài sản IT</Text>
            <Text style={styles.subtitle}>Chỉ hiển thị trạng thái mới nhất</Text>
          </View>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{filtered.length} TS</Text>
          </View>
        </View>

        <View style={styles.searchWrap}>
          <Search size={16} color={Colors.slate[400]} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Tìm Mã TS, Serial/PPID, Tên thiết bị..."
            placeholderTextColor={Colors.slate[400]}
            style={styles.searchInput}
          />
          <Pressable onPress={() => openScanner('asset')} style={{ padding: 4 }}>
            <QrCode size={16} color={Colors.slate[500]} />
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {FILTERS.map((f) => {
            const active = statusFilter === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setStatusFilter(f.key)}
                style={[styles.chip, active ? styles.chipActive : styles.chipIdle]}
              >
                <Text style={[styles.chipText, active ? styles.chipTextActive : styles.chipTextIdle]}>
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.code}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor={Colors.brand[600]} />
        }
        renderItem={({ item }) => (
          <AssetCard asset={item} onPress={() => openAssetDetail(item)} />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Không tìm thấy thiết bị</Text>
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
  countBadge: {
    backgroundColor: Colors.brand[50],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.brand[600],
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.slate[200],
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: Colors.slate[900],
    padding: 0,
  },
  chipsRow: {
    gap: 6,
    marginTop: 12,
    paddingBottom: 2,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  chipActive: {
    backgroundColor: Colors.brand[600],
  },
  chipIdle: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.slate[200],
  },
  chipText: {
    fontSize: 11,
  },
  chipTextActive: {
    fontWeight: '700',
    color: Colors.white,
  },
  chipTextIdle: {
    fontWeight: '600',
    color: Colors.slate[600],
  },
  listContent: {
    padding: 16,
    gap: 10,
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

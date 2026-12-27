import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLogs } from '@/hooks/useData';
import { Colors } from '@/theme/colors';
import type { LogType } from '@/types';
import { logTypeMeta } from '@/utils/status';

const LOG_FILTERS: { key: 'all' | LogType; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'PICK', label: 'LẤY KỆ' },
  { key: 'RETURN', label: 'TRẢ KỆ' },
  { key: 'STATUS', label: 'ĐỔI TRẠNG THÁI' },
];

export default function LogsScreen() {
  const { data: logs = [], refetch, isRefetching } = useLogs();
  const [filter, setFilter] = useState<'all' | LogType>('all');

  const filtered = useMemo(
    () => logs.filter((l) => filter === 'all' || l.type === filter),
    [logs, filter]
  );

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.title}>Log thao tác</Text>
            <Text style={styles.subtitle}>Lấy kệ • Trả kệ • Đổi trạng thái</Text>
          </View>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{filtered.length} log</Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {LOG_FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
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
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor={Colors.brand[600]} />
        }
        renderItem={({ item }) => {
          const b = logTypeMeta(item.type);
          return (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={[styles.typeBadge, { backgroundColor: b.bg, borderColor: b.border }]}>
                  <Text style={[styles.typeText, { color: b.text }]}>{b.label}</Text>
                </View>
                <Text style={styles.time}>{item.time}</Text>
              </View>
              <Text style={styles.itemTitle}>
                {item.code} — {item.name}
              </Text>
              <View style={styles.metaRow}>
                <Text style={styles.metaText}>
                  Kệ: <Text style={styles.metaBold}>{item.rack}</Text> • SL:{' '}
                  <Text style={styles.metaBold}>{item.qty}</Text>
                </Text>
                <Text style={styles.metaText}>{item.actor}</Text>
              </View>
              {!!item.note && (
                <Text style={styles.note} numberOfLines={1}>
                  {item.note}
                </Text>
              )}
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Chưa có lịch sử thao tác</Text>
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
    backgroundColor: Colors.slate[200],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.slate[700],
  },
  chipsRow: {
    gap: 6,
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
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.slate[100],
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  typeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  time: {
    fontSize: 10,
    fontWeight: '500',
    color: Colors.slate[400],
  },
  itemTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.slate[900],
    marginTop: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  metaText: {
    fontSize: 11,
    color: Colors.slate[500],
  },
  metaBold: {
    fontWeight: '700',
    color: Colors.slate[700],
  },
  note: {
    fontSize: 10,
    color: Colors.slate[400],
    marginTop: 4,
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

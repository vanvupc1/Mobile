import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/theme/colors';
import type { Rack } from '@/types';
import { getRackStats } from '@/utils/status';

interface Props {
  rack: Rack;
  onSelectBin: (rackId: string, binCode: string) => void;
}

export function RackCard({ rack, onSelectBin }: Props) {
  const stats = getRackStats(rack);
  const hasLow = stats.lowCount > 0;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>{rack.name}</Text>
          <Text style={styles.subtitle}>
            {stats.totalQty} / {rack.capacity} vị trí • {rack.bins.length} ô kệ
          </Text>
        </View>
        <View style={[styles.badge, hasLow ? styles.badgeLow : styles.badgeOk]}>
          <Text style={[styles.badgeText, hasLow ? styles.badgeTextLow : styles.badgeTextOk]}>
            {hasLow ? `Thiếu ${stats.lowCount}` : 'Đủ tồn'}
          </Text>
        </View>
      </View>

      <View style={styles.progressBg}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${stats.pct}%`,
              backgroundColor: hasLow ? Colors.amber[500] : Colors.brand[600],
            },
          ]}
        />
      </View>

      <View style={styles.binsGrid}>
        {rack.bins.map((b) => {
          const bQty = b.items.reduce((sum, i) => sum + i.qty, 0);
          const bLow = b.items.some((i) => i.qty < i.min);
          return (
            <Pressable
              key={b.code}
              onPress={() => onSelectBin(rack.id, b.code)}
              style={({ pressed }) => [
                styles.binBtn,
                bLow ? styles.binBtnLow : styles.binBtnNormal,
                pressed && styles.binPressed,
              ]}
            >
              <View style={styles.binTop}>
                <Text style={[styles.binCode, bLow ? styles.binCodeLow : styles.binCodeNormal]}>
                  {b.code}
                </Text>
                <View style={styles.binQtyBadge}>
                  <Text style={styles.binQtyText}>{bQty}</Text>
                </View>
              </View>
              <Text style={styles.binLabel} numberOfLines={1}>
                {b.label.split(':')[1]?.trim() || b.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.slate[100],
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.slate[900],
  },
  subtitle: {
    fontSize: 11,
    color: Colors.slate[500],
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeLow: {
    backgroundColor: Colors.rose[50],
    borderColor: Colors.rose[200],
  },
  badgeOk: {
    backgroundColor: Colors.emerald[50],
    borderColor: Colors.emerald[200],
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  badgeTextLow: {
    color: Colors.rose[600],
  },
  badgeTextOk: {
    color: Colors.emerald[700],
  },
  progressBg: {
    width: '100%',
    height: 8,
    backgroundColor: Colors.slate[100],
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  binsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  binBtn: {
    width: '48.5%',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  binBtnLow: {
    backgroundColor: 'rgba(255,241,242,0.5)',
    borderColor: Colors.rose[200],
  },
  binBtnNormal: {
    backgroundColor: Colors.slate[50],
    borderColor: Colors.slate[200],
  },
  binPressed: {
    transform: [{ scale: 0.97 }],
  },
  binTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  binCode: {
    fontSize: 12,
    fontWeight: '800',
  },
  binCodeLow: {
    color: Colors.rose[700],
  },
  binCodeNormal: {
    color: Colors.brand[600],
  },
  binQtyBadge: {
    backgroundColor: Colors.white,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.slate[200],
  },
  binQtyText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.slate[700],
  },
  binLabel: {
    fontSize: 10,
    color: Colors.slate[500],
    marginTop: 4,
  },
});

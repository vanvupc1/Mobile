import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { AssetStatus } from '@/types';
import { statusMeta } from '@/utils/status';

interface Props {
  status: AssetStatus;
  showDot?: boolean;
}

export function StatusBadge({ status, showDot = false }: Props) {
  const m = statusMeta(status);
  return (
    <View style={[styles.badge, { backgroundColor: m.bg, borderColor: m.border }]}>
      {showDot && <View style={[styles.dot, { backgroundColor: m.dot }]} />}
      <Text style={[styles.text, { color: m.text }]}>{m.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontSize: 10,
    fontWeight: '700',
  },
});

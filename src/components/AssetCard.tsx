import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBadge } from '@/components/StatusBadge';
import { Colors } from '@/theme/colors';
import type { Asset } from '@/types';

interface Props {
  asset: Asset;
  onPress: () => void;
}

export function AssetCard({ asset, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.topRow}>
        <View style={styles.left}>
          <View style={styles.badgesRow}>
            <View style={styles.codeBadge}>
              <Text style={styles.codeText}>{asset.code}</Text>
            </View>
            {!!asset.rackLoc && (
              <View style={styles.rackBadge}>
                <Text style={styles.rackText}>Kệ {asset.rackLoc}</Text>
              </View>
            )}
          </View>
          <Text style={styles.name} numberOfLines={1}>
            {asset.name}
          </Text>
        </View>
        <StatusBadge status={asset.status} showDot />
      </View>

      <View style={styles.footer}>
        <Text style={styles.holder} numberOfLines={1}>
          {asset.holder} • {asset.dept}
        </Text>
        <Text style={styles.action}>Đổi trạng thái →</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.slate[100],
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  pressed: {
    transform: [{ scale: 0.985 }],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  left: {
    flex: 1,
    minWidth: 0,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  codeBadge: {
    backgroundColor: Colors.brand[50],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  codeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.brand[600],
  },
  rackBadge: {
    backgroundColor: Colors.slate[100],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  rackText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.slate[600],
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.slate[900],
    marginTop: 6,
  },
  footer: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.slate[100],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  holder: {
    fontSize: 11,
    color: Colors.slate[500],
    flex: 1,
    marginRight: 8,
  },
  action: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.brand[600],
  },
});

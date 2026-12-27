import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/theme/colors';

interface Props {
  title: string;
  value: number;
  valueColor?: string;
  icon: React.ReactNode;
  onPress: () => void;
}

export function KpiCard({ title, value, valueColor = Colors.white, icon, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.topRow}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {icon}
      </View>
      <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 16,
    padding: 14,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  title: {
    fontSize: 11,
    fontWeight: '500',
    color: Colors.slate[300],
    flex: 1,
  },
  value: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 4,
  },
});

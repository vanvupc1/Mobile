import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { X } from 'lucide-react-native';
import { BottomSheetModal } from '@/components/BottomSheetModal';
import { useAuth } from '@/hooks/useAuth';
import { useRackTransaction } from '@/hooks/useData';
import { Colors } from '@/theme/colors';
import type { Bin, Rack } from '@/types';

interface Props {
  rack: Rack | null;
  bin: Bin | null;
  onClose: () => void;
}

export function BinDetailSheet({ rack, bin, onClose }: Props) {
  const { session } = useAuth();
  const tx = useRackTransaction();
  const [actor, setActor] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (bin) {
      setActor(session?.fullName || session?.username || 'IT Admin');
      setNote('');
    }
  }, [bin, session?.fullName, session?.username]);

  if (!rack || !bin) return null;

  const handleAction = async (sku: string, name: string, qty: number, action: 'PICK' | 'RETURN') => {
    if (action === 'PICK' && qty <= 0) {
      Alert.alert('Hết tồn kho', `Ô ${bin.code} đã hết ${name}!`);
      return;
    }
    try {
      await tx.mutateAsync({
        rackId: rack.id,
        binCode: bin.code,
        sku,
        action,
        actor: actor.trim() || session?.fullName || session?.username || 'IT Admin',
        note: note.trim() || (action === 'PICK' ? 'Lấy thiết bị từ kệ' : 'Trả thiết bị về kệ'),
      });
    } catch (err: any) {
      Alert.alert('Lỗi giao dịch', err?.message || 'Không thể thực hiện thao tác');
    }
  };

  return (
    <BottomSheetModal visible={!!rack && !!bin} onClose={onClose}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.qrBadge}>
            <Text style={styles.qrText}>QR Kệ: {bin.code}</Text>
          </View>
          <Text style={styles.title}>{rack.name}</Text>
          <Text style={styles.subtitle}>{bin.label}</Text>
        </View>
        <Pressable onPress={onClose} style={styles.closeBtn}>
          <X size={16} color={Colors.slate[500]} />
        </Pressable>
      </View>

      <View style={styles.inputsRow}>
        <TextInput
          value={actor}
          onChangeText={setActor}
          placeholder="Người lấy / trả (VD: Rose)"
          placeholderTextColor={Colors.slate[400]}
          style={styles.input}
        />
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Ghi chú (VD: Cấp phát)"
          placeholderTextColor={Colors.slate[400]}
          style={styles.input}
        />
      </View>

      <View style={styles.itemsList}>
        {bin.items.map((it) => {
          const isLow = it.qty < it.min;
          return (
            <View
              key={it.sku}
              style={[styles.itemCard, isLow ? styles.itemCardLow : styles.itemCardNormal]}
            >
              <View style={styles.itemTop}>
                <View style={styles.itemInfo}>
                  <Text style={styles.sku}>{it.sku}</Text>
                  <Text style={styles.itemName}>{it.name}</Text>
                  {isLow && (
                    <Text style={styles.lowText}>
                      Sắp hết (min {it.min} {it.unit})
                    </Text>
                  )}
                </View>
                <View style={styles.qtyBox}>
                  <Text style={[styles.qtyNum, isLow && { color: Colors.rose[600] }]}>
                    {it.qty}
                  </Text>
                  <Text style={styles.qtyUnit}>{it.unit}</Text>
                </View>
              </View>

              <View style={styles.btnRow}>
                <Pressable
                  disabled={tx.isPending}
                  onPress={() => handleAction(it.sku, it.name, it.qty, 'PICK')}
                  style={[styles.actionBtn, { backgroundColor: Colors.amber[500] }]}
                >
                  <Text style={styles.actionBtnText}>LẤY khỏi kệ (-1)</Text>
                </Pressable>
                <Pressable
                  disabled={tx.isPending}
                  onPress={() => handleAction(it.sku, it.name, it.qty, 'RETURN')}
                  style={[styles.actionBtn, { backgroundColor: Colors.emerald[600] }]}
                >
                  <Text style={styles.actionBtnText}>TRẢ về kệ (+1)</Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  headerLeft: {
    flex: 1,
  },
  qrBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.brand[50],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  qrText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.brand[600],
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.slate[900],
    marginTop: 8,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.slate[500],
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 999,
    backgroundColor: Colors.slate[100],
  },
  inputsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: Colors.slate[50],
    borderWidth: 1,
    borderColor: Colors.slate[200],
    fontSize: 12,
    fontWeight: '500',
    color: Colors.slate[900],
  },
  itemsList: {
    gap: 10,
  },
  itemCard: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  itemCardLow: {
    backgroundColor: 'rgba(255,241,242,0.4)',
    borderColor: Colors.rose[200],
  },
  itemCardNormal: {
    backgroundColor: Colors.slate[50],
    borderColor: Colors.slate[100],
  },
  itemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  itemInfo: {
    flex: 1,
  },
  sku: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.slate[400],
  },
  itemName: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.slate[900],
    marginTop: 2,
  },
  lowText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.rose[600],
    marginTop: 4,
  },
  qtyBox: {
    alignItems: 'flex-end',
  },
  qtyNum: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.slate[900],
  },
  qtyUnit: {
    fontSize: 10,
    color: Colors.slate[400],
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.white,
  },
});

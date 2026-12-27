import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { LogOut, RotateCcw, Wifi } from 'lucide-react-native';
import { BottomSheetModal } from '@/components/BottomSheetModal';
import { useAuth } from '@/hooks/useAuth';
import { useResetDemoData } from '@/hooks/useData';
import { Colors } from '@/theme/colors';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function SettingsSheet({ visible, onClose }: Props) {
  const { session, recheckConnection, logout } = useAuth();
  const resetDemo = useResetDemoData();

  const displayName = session?.fullName || session?.username || 'admin';
  const initials = displayName.slice(0, 2).toUpperCase();
  const isOnline = session?.mode === 'online';

  const handleRecheck = async () => {
    const res = await recheckConnection();
    Alert.alert('Kiểm tra kết nối', res.message);
  };

  const handleLogout = async () => {
    onClose();
    await logout();
  };

  const handleReset = async () => {
    await resetDemo.mutateAsync();
    onClose();
    Alert.alert('Thành công', 'Đã reset dữ liệu mẫu!');
  };

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.profileRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.username} numberOfLines={1}>
            {displayName}
          </Text>
          <Text style={styles.role}>Quản lý Tài sản & Kho Kệ • CEVA VN</Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Server Address</Text>
          <Text style={styles.infoVal} numberOfLines={1}>
            {session?.serverUrl || 'https://demo-api.local'}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Trạng thái kết nối</Text>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.dot,
                { backgroundColor: isOnline ? Colors.emerald[500] : Colors.amber[500] },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                { color: isOnline ? Colors.emerald[600] : Colors.amber[600] },
              ]}
            >
              {isOnline ? 'Backend Online' : 'Demo Offline'}
            </Text>
          </View>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Lưu trữ dữ liệu</Text>
          <View style={styles.statusRow}>
            <View style={[styles.dot, { backgroundColor: Colors.emerald[500] }]} />
            <Text style={[styles.statusText, { color: Colors.emerald[600] }]}>
              SQLite + SecureStore
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable onPress={handleRecheck} style={styles.btnIndigo}>
          <Wifi size={16} color={Colors.brand[600]} />
          <Text style={styles.btnIndigoText}>Kiểm tra lại kết nối</Text>
        </Pressable>

        <Pressable onPress={handleLogout} style={styles.btnDark}>
          <LogOut size={16} color={Colors.white} />
          <Text style={styles.btnDarkText}>Đăng xuất</Text>
        </Pressable>

        <Pressable onPress={handleReset} style={styles.btnRose}>
          <RotateCcw size={16} color={Colors.rose[600]} />
          <Text style={styles.btnRoseText}>Reset dữ liệu mẫu</Text>
        </Pressable>

        <Pressable onPress={onClose} style={styles.btnGray}>
          <Text style={styles.btnGrayText}>Đóng</Text>
        </Pressable>
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: Colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '800',
  },
  profileInfo: {
    flex: 1,
  },
  username: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.slate[900],
  },
  role: {
    fontSize: 12,
    color: Colors.slate[500],
    marginTop: 2,
  },
  infoCard: {
    backgroundColor: Colors.slate[50],
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.slate[100],
    gap: 10,
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  infoLabel: {
    fontSize: 12,
    color: Colors.slate[500],
    fontWeight: '500',
  },
  infoVal: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.slate[800],
    maxWidth: 190,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  actions: {
    gap: 10,
  },
  btnIndigo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: Colors.brand[50],
    borderWidth: 1,
    borderColor: Colors.brand[100],
  },
  btnIndigoText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.brand[600],
  },
  btnDark: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: Colors.slate[900],
  },
  btnDarkText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.white,
  },
  btnRose: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: Colors.rose[50],
    borderWidth: 1,
    borderColor: Colors.rose[200],
  },
  btnRoseText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.rose[600],
  },
  btnGray: {
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: Colors.slate[100],
  },
  btnGrayText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.slate[700],
  },
});

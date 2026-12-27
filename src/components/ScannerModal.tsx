import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Flashlight, QrCode, X } from 'lucide-react-native';
import { Colors } from '@/theme/colors';

interface Props {
  visible: boolean;
  initialMode?: 'rack' | 'asset';
  onClose: () => void;
  onCodeScanned: (code: string) => void;
}

export function ScannerModal({ visible, initialMode = 'rack', onClose, onCodeScanned }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<'rack' | 'asset'>(initialMode);
  const [torch, setTorch] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const lastScanRef = useRef<{ code: string; ts: number }>({ code: '', ts: 0 });

  useEffect(() => {
    if (visible) {
      setMode(initialMode);
      setManualCode('');
      setTorch(false);
      if (!permission?.granted) {
        requestPermission();
      }
    }
  }, [visible, initialMode, permission?.granted, requestPermission]);

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    const clean = (data || '').trim().toUpperCase();
    if (!clean) return;
    const now = Date.now();
    if (lastScanRef.current.code === clean && now - lastScanRef.current.ts < 2000) {
      return;
    }
    lastScanRef.current = { code: clean, ts: now };
    onCodeScanned(clean);
  };

  const handleManualSubmit = () => {
    const clean = manualCode.trim().toUpperCase();
    if (!clean) return;
    onCodeScanned(clean);
  };

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <Pressable onPress={onClose} style={styles.iconBtn}>
            <X size={20} color={Colors.white} />
          </Pressable>
          <Text style={styles.topTitle}>Scan QR Laser</Text>
          <Pressable
            onPress={() => setTorch((t) => !t)}
            style={[styles.iconBtn, torch && { backgroundColor: Colors.brand[600] }]}
          >
            <Flashlight size={20} color={Colors.white} />
          </Pressable>
        </View>

        <View style={styles.modeWrap}>
          <View style={styles.modeToggle}>
            <Pressable
              onPress={() => setMode('rack')}
              style={[styles.modeBtn, mode === 'rack' && styles.modeBtnActive]}
            >
              <Text style={[styles.modeText, mode === 'rack' && styles.modeTextActive]}>
                QR Kệ (Lấy / Trả)
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setMode('asset')}
              style={[styles.modeBtn, mode === 'asset' && styles.modeBtnActive]}
            >
              <Text style={[styles.modeText, mode === 'asset' && styles.modeTextActive]}>
                QR Tài sản
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.cameraArea}>
          <Text style={styles.hint}>
            {mode === 'rack'
              ? 'Hướng camera vào mã QR Kệ (VD: A-01, B-01) để LẤY hoặc TRẢ về kệ'
              : 'Hướng camera vào QR Tài sản để xem thông tin & đổi trạng thái nhanh'}
          </Text>

          <View style={styles.viewfinder}>
            {permission?.granted ? (
              <CameraView
                style={StyleSheet.absoluteFill}
                facing="back"
                enableTorch={torch}
                barcodeScannerSettings={{
                  barcodeTypes: ['qr', 'code128', 'code39', 'ean13', 'ean8', 'datamatrix'],
                }}
                onBarcodeScanned={handleBarcodeScanned}
              />
            ) : (
              <View style={styles.permBox}>
                <QrCode size={64} color="rgba(255,255,255,0.25)" />
                <Text style={styles.permText}>Cần quyền Camera để quét QR</Text>
                <Pressable onPress={requestPermission} style={styles.permBtn}>
                  <Text style={styles.permBtnText}>Cấp quyền Camera</Text>
                </Pressable>
              </View>
            )}
            <View style={[styles.corner, styles.tl]} />
            <View style={[styles.corner, styles.tr]} />
            <View style={[styles.corner, styles.bl]} />
            <View style={[styles.corner, styles.br]} />
          </View>
        </View>

        <View style={styles.manualBox}>
          <Text style={styles.manualLabel}>
            Hoặc nhập mã QR thủ công (A-01, B-01, CEVA04P-03001)
          </Text>
          <View style={styles.manualRow}>
            <TextInput
              value={manualCode}
              onChangeText={setManualCode}
              onSubmitEditing={handleManualSubmit}
              placeholder="Nhập mã kệ hoặc mã TS..."
              placeholderTextColor={Colors.slate[500]}
              style={styles.manualInput}
              autoCapitalize="characters"
              returnKeyType="go"
            />
            <Pressable onPress={handleManualSubmit} style={styles.manualBtn}>
              <Text style={styles.manualBtnText}>Mở</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 12,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: 0.5,
  },
  modeWrap: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  modeToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 4,
    borderRadius: 16,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: Colors.brand[600],
  },
  modeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.slate[300],
  },
  modeTextActive: {
    color: Colors.white,
  },
  cameraArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  hint: {
    fontSize: 12,
    color: Colors.slate[300],
    textAlign: 'center',
    marginBottom: 20,
  },
  viewfinder: {
    width: 240,
    height: 240,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: Colors.slate[900],
    alignItems: 'center',
    justifyContent: 'center',
  },
  permBox: {
    alignItems: 'center',
    gap: 10,
    padding: 16,
  },
  permText: {
    fontSize: 12,
    color: Colors.slate[400],
    textAlign: 'center',
  },
  permBtn: {
    backgroundColor: Colors.brand[600],
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  permBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.white,
  },
  corner: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderColor: Colors.brand[400],
  },
  tl: { top: 12, left: 12, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 12 },
  tr: { top: 12, right: 12, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 12 },
  bl: { bottom: 12, left: 12, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 12 },
  br: { bottom: 12, right: 12, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 12 },
  manualBox: {
    backgroundColor: Colors.slate[900],
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  manualLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.slate[400],
    marginBottom: 8,
  },
  manualRow: {
    flexDirection: 'row',
    gap: 8,
  },
  manualInput: {
    flex: 1,
    backgroundColor: Colors.slate[800],
    borderWidth: 1,
    borderColor: Colors.slate[700],
    color: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    fontSize: 14,
  },
  manualBtn: {
    backgroundColor: Colors.brand[600],
    paddingHorizontal: 20,
    borderRadius: 16,
    justifyContent: 'center',
  },
  manualBtnText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
});

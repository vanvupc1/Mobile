import { BottomSheetModal } from "@/components/BottomSheetModal";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/hooks/useAuth";
import { useUpdateAssetStatus } from "@/hooks/useData";
import { Colors } from "@/theme/colors";
import type { Asset, AssetStatus } from "@/types";
import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

interface Props {
  asset: Asset | null;
  onClose: () => void;
}

export function AssetDetailSheet({ asset, onClose }: Props) {
  const { session } = useAuth();
  const updateStatus = useUpdateAssetStatus();
  const [actor, setActor] = useState("");

  useEffect(() => {
    if (asset) {
      setActor(session?.fullName || session?.username || asset.holder);
    }
  }, [asset, session?.fullName, session?.username]);

  if (!asset) return null;

  const handleStatusChange = async (newStatus: AssetStatus) => {
    try {
      await updateStatus.mutateAsync({
        code: asset.code,
        oldStatus: asset.status,
        newStatus,
        actor: actor.trim() || asset.holder,
      });
      onClose();
    } catch (err: any) {
      Alert.alert("Lỗi", err?.message || "Không thể cập nhật trạng thái");
    }
  };

  return (
    <BottomSheetModal visible={!!asset} onClose={onClose}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.codeBadge}>
            <Text style={styles.codeText}>{asset.code}</Text>
          </View>
          <Text style={styles.title}>{asset.name}</Text>
          <Text style={styles.updated}>Cập nhật: {asset.updatedAt}</Text>
        </View>
        <StatusBadge status={asset.status} />
      </View>

      <View style={styles.infoBox}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Fixed Code</Text>
          <Text style={styles.infoValue}>{asset.fixedCode || "N/A"}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>VN Name</Text>
          <Text style={styles.infoValue}>{asset.code}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Specifications</Text>
          <Text
            style={[
              styles.infoValue,
              { flex: 1, textAlign: "right", marginLeft: 12 },
            ]}
            numberOfLines={2}
          >
            {asset.specifications || "N/A"}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>User</Text>
          <Text style={styles.infoValue} numberOfLines={1}>
            {asset.holder}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Location</Text>
          <Text style={styles.infoValue}>{asset.location || "N/A"}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>MAC</Text>
          <Text style={styles.infoValue}>
            {asset.macLan || asset.macWireless || "N/A"}
          </Text>
        </View>
      </View>

      <View style={styles.actionsSection}>
        <Text style={styles.inputLabel}>
          Người thao tác / ghi chú (tùy chọn)
        </Text>
        <TextInput
          value={actor}
          onChangeText={setActor}
          placeholder="Người thực hiện..."
          placeholderTextColor={Colors.slate[400]}
          style={styles.input}
        />

        <Text style={styles.quickTitle}>Thay đổi trạng thái nhanh</Text>
        <View style={styles.grid}>
          <Pressable
            disabled={updateStatus.isPending}
            onPress={() => handleStatusChange("using")}
            style={[styles.statusBtn, { backgroundColor: Colors.emerald[600] }]}
          >
            <Text style={styles.statusBtnTextWhite}>Đang sử dụng</Text>
          </Pressable>
          <Pressable
            disabled={updateStatus.isPending}
            onPress={() => handleStatusChange("pending")}
            style={[styles.statusBtn, { backgroundColor: Colors.sky[600] }]}
          >
            <Text style={styles.statusBtnTextWhite}>Chờ cấp phát</Text>
          </Pressable>
          <Pressable
            disabled={updateStatus.isPending}
            onPress={() => handleStatusChange("maintenance")}
            style={[styles.statusBtn, { backgroundColor: Colors.amber[500] }]}
          >
            <Text style={styles.statusBtnTextWhite}>Đang bảo trì</Text>
          </Pressable>
          <Pressable
            disabled={updateStatus.isPending}
            onPress={() => handleStatusChange("broken")}
            style={[
              styles.statusBtn,
              {
                backgroundColor: Colors.rose[50],
                borderWidth: 1,
                borderColor: Colors.rose[200],
              },
            ]}
          >
            <Text
              style={[styles.statusBtnTextWhite, { color: Colors.rose[600] }]}
            >
              Hỏng / Thanh lý
            </Text>
          </Pressable>
        </View>
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  headerLeft: {
    flex: 1,
  },
  codeBadge: {
    alignSelf: "flex-start",
    backgroundColor: Colors.brand[50],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  codeText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.brand[600],
  },
  title: {
    fontSize: 16,
    fontWeight: "800",
    color: Colors.slate[900],
    marginTop: 8,
  },
  updated: {
    fontSize: 11,
    color: Colors.slate[400],
    marginTop: 2,
  },
  infoBox: {
    backgroundColor: Colors.slate[50],
    borderRadius: 16,
    padding: 14,
    marginTop: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.slate[100],
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 12,
    color: Colors.slate[500],
  },
  infoValue: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.slate[900],
  },
  actionsSection: {
    marginTop: 16,
    gap: 10,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.slate[800],
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.slate[50],
    borderWidth: 1,
    borderColor: Colors.slate[200],
    fontSize: 12,
    fontWeight: "500",
    color: Colors.slate[900],
  },
  quickTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.slate[800],
    paddingTop: 4,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  statusBtn: {
    width: "48.5%",
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: "center",
  },
  statusBtnTextWhite: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.white,
  },
});

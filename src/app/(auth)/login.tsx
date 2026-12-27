import { useAuth } from "@/hooks/useAuth";
import { Colors } from "@/theme/colors";
import axios from "axios";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Lock,
  LogIn,
  Server,
  Sparkles,
  User,
  X,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type StepState = "idle" | "loading" | "done" | "error";

export default function LoginScreen() {
  const { savedServer, setSessionAndPersist } = useAuth();
  const [serverUrl, setServerUrl] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [step1, setStep1] = useState<StepState>("idle");
  const [step2, setStep2] = useState<StepState>("idle");
  const [step3, setStep3] = useState<StepState>("idle");
  const [statusBox, setStatusBox] = useState<{
    type: "loading" | "success" | "error";
    msg: string;
    showActions?: boolean;
  } | null>(null);

  useEffect(() => {
    if (savedServer && !serverUrl) {
      setServerUrl(savedServer);
    }
  }, [savedServer, serverUrl]);

  const fillDemo = () => {
    setServerUrl("https://demo-api.local");
    setUsername("admin");
    setPassword("123456");
    setStep1("idle");
    setStep2("idle");
    setStep3("idle");
    setStatusBox(null);
  };

  const startLoginFlow = async (forceDemo = false) => {
    const cleanServer = serverUrl.trim().replace(/\/+$/, "");
    const cleanUser = username.trim();

    if (!cleanServer) {
      setStatusBox({
        type: "error",
        msg: "Vui lòng nhập Địa chỉ Server (Server Address).",
      });
      return;
    }
    if (!cleanUser || !password) {
      setStatusBox({
        type: "error",
        msg: "Vui lòng nhập đầy đủ Tên đăng nhập và Mật khẩu.",
      });
      return;
    }

    const isDemo = forceDemo || cleanServer === "https://demo-api.local";
    setSubmitting(true);
    setStep1("idle");
    setStep2("idle");
    setStep3("idle");

    // Bước 1: Kết nối Server
    setStep1("loading");
    setStatusBox({ type: "loading", msg: "Đang kiểm tra kết nối server..." });

    if (isDemo) {
      await new Promise((r) => setTimeout(r, 350));
      setStep1("done");
    } else {
      try {
        await axios.get(`${cleanServer}/health`, { timeout: 4000 });
        setStep1("done");
      } catch {
        setStep1("error");
        setStatusBox({
          type: "error",
          msg: `Không thể kết nối đến ${cleanServer}/health (lỗi mạng hoặc timeout 4s).`,
          showActions: true,
        });
        setSubmitting(false);
        return;
      }
    }

    // Bước 2: Xác thực (Auth)
    setStep2("loading");
    setStatusBox({ type: "loading", msg: "Đang xác thực tài khoản..." });

    let token = "";
    let fullName = cleanUser;
    if (isDemo) {
      await new Promise((r) => setTimeout(r, 350));
      if (cleanUser === "admin" && password === "123456") {
        token = "demo-offline-token";
        fullName = "IT Admin";
        setStep2("done");
      } else {
        setStep2("error");
        setStatusBox({
          type: "error",
          msg: "Sai tài khoản/mật khẩu Demo (mặc định: admin / 123456).",
        });
        setSubmitting(false);
        return;
      }
    } else {
      try {
        const res = await axios.post(
          `${cleanServer}/api/v1/auth/login`,
          { username: cleanUser, password, fullname: cleanUser },
          { timeout: 6000 },
        );
        const t = res.data?.token || res.data?.accessToken;
        if (!t) throw new Error("Token không hợp lệ");
        token = t;
        fullName = res.data?.user?.fullName || cleanUser;
        setStep2("done");
      } catch (err: any) {
        setStep2("error");
        setStatusBox({
          type: "error",
          msg:
            err?.response?.data?.message ||
            err?.message ||
            "Xác thực thất bại.",
        });
        setSubmitting(false);
        return;
      }
    }

    // Bước 3: Vào trang Dashboard
    setStep3("loading");
    setStatusBox({
      type: "success",
      msg: "Xác thực thành công! Đang vào hệ thống...",
    });
    await new Promise((r) => setTimeout(r, 400));
    setStep3("done");
    setSubmitting(false);

    await setSessionAndPersist({
      username: cleanUser,
      fullName,
      serverUrl: cleanServer,
      token,
      mode: isDemo ? "demo" : "online",
      remember,
    });
  };

  const continueOfflineDemo = () => {
    if (!username.trim()) {
      setUsername("admin");
      setPassword("123456");
    }
    startLoginFlow(true);
  };

  const renderStepCircle = (num: number, state: StepState) => {
    if (state === "loading") {
      return (
        <View style={[styles.stepCircle, styles.stepCircleLoading]}>
          <ActivityIndicator size="small" color={Colors.brand[600]} />
        </View>
      );
    }
    if (state === "done") {
      return (
        <View style={[styles.stepCircle, styles.stepCircleDone]}>
          <Check size={14} color={Colors.white} />
        </View>
      );
    }
    if (state === "error") {
      return (
        <View style={[styles.stepCircle, styles.stepCircleError]}>
          <X size={14} color={Colors.white} />
        </View>
      );
    }
    return (
      <View style={styles.stepCircle}>
        <Text style={styles.stepNum}>{num}</Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topHeader}>
          <View style={styles.logoBox}>
            <Server size={28} color={Colors.white} />
          </View>
          <Text style={styles.appTitle}>ITAsset & Rack</Text>
          <Text style={styles.appSubtitle}>
            Đăng nhập hệ thống quản lý tài sản & kho kệ
          </Text>
        </View>

        <View style={styles.formCard}>
          {/* 3-Step Progress */}
          <View style={styles.stepsRow}>
            <View style={styles.stepItem}>
              {renderStepCircle(1, step1)}
              <Text style={styles.stepLabel}>Kết nối{"\n"}Server</Text>
            </View>
            <View style={styles.stepItem}>
              {renderStepCircle(2, step2)}
              <Text style={styles.stepLabel}>Xác thực{"\n"}(Auth)</Text>
            </View>
            <View style={styles.stepItem}>
              {renderStepCircle(3, step3)}
              <Text style={styles.stepLabel}>Vào trang{"\n"}Dashboard</Text>
            </View>
          </View>

          {statusBox && (
            <View
              style={[
                styles.statusBox,
                statusBox.type === "loading" && styles.statusLoading,
                statusBox.type === "success" && styles.statusSuccess,
                statusBox.type === "error" && styles.statusError,
              ]}
            >
              {statusBox.type === "loading" ? (
                <ActivityIndicator size="small" color={Colors.brand[600]} />
              ) : statusBox.type === "success" ? (
                <CheckCircle2 size={16} color={Colors.emerald[700]} />
              ) : (
                <AlertCircle size={16} color={Colors.rose[700]} />
              )}
              <View style={styles.statusTextWrap}>
                <Text
                  style={[
                    styles.statusText,
                    statusBox.type === "loading" && {
                      color: Colors.brand[600],
                    },
                    statusBox.type === "success" && {
                      color: Colors.emerald[700],
                    },
                    statusBox.type === "error" && { color: Colors.rose[700] },
                  ]}
                >
                  {statusBox.msg}
                </Text>
                {statusBox.showActions && (
                  <View style={styles.errorActions}>
                    <Pressable
                      onPress={() => startLoginFlow(false)}
                      style={styles.retryBtn}
                    >
                      <Text style={styles.retryBtnText}>Thử lại</Text>
                    </Pressable>
                    <Pressable
                      onPress={continueOfflineDemo}
                      style={styles.offlineBtn}
                    >
                      <Text style={styles.offlineBtnText}>
                        Tiếp tục Demo (Offline)
                      </Text>
                    </Pressable>
                  </View>
                )}
              </View>
            </View>
          )}

          {/* Fields */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Địa chỉ Server (Server Address)</Text>
            <View style={styles.inputWrap}>
              <Globe size={16} color={Colors.slate[400]} />
              <TextInput
                value={serverUrl}
                onChangeText={setServerUrl}
                placeholder="https://api.example.com"
                placeholderTextColor={Colors.slate[400]}
                autoCapitalize="none"
                keyboardType="url"
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Tên đăng nhập (Username)</Text>
            <View style={styles.inputWrap}>
              <User size={16} color={Colors.slate[400]} />
              <TextInput
                value={username}
                onChangeText={setUsername}
                placeholder="vd: it.admin"
                placeholderTextColor={Colors.slate[400]}
                autoCapitalize="none"
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Mật khẩu (Password)</Text>
            <View style={styles.inputWrap}>
              <Lock size={16} color={Colors.slate[400]} />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Nhập mật khẩu..."
                placeholderTextColor={Colors.slate[400]}
                secureTextEntry={!showPw}
                style={styles.input}
              />
              <Pressable
                onPress={() => setShowPw((p) => !p)}
                style={{ padding: 4 }}
              >
                {showPw ? (
                  <EyeOff size={16} color={Colors.slate[400]} />
                ) : (
                  <Eye size={16} color={Colors.slate[400]} />
                )}
              </Pressable>
            </View>
          </View>

          <Pressable
            onPress={() => setRemember((r) => !r)}
            style={styles.rememberRow}
          >
            <View style={[styles.checkbox, remember && styles.checkboxChecked]}>
              {remember && <Check size={12} color={Colors.white} />}
            </View>
            <Text style={styles.rememberText}>
              Ghi nhớ kết nối & phiên đăng nhập
            </Text>
          </Pressable>

          <Pressable
            disabled={submitting}
            onPress={() => startLoginFlow(false)}
            style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
          >
            <LogIn size={16} color={Colors.white} />
            <Text style={styles.submitText}>Đăng nhập</Text>
          </Pressable>

          <Pressable onPress={fillDemo} style={styles.demoBtn}>
            <Sparkles size={14} color={Colors.brand[600]} />
            <Text style={styles.demoText}>
              Điền nhanh Demo (admin / 123456)
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  scrollContent: {
    flexGrow: 1,
  },
  topHeader: {
    paddingTop: 56,
    paddingBottom: 24,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  logoBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: Colors.brand[600],
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  appTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.white,
  },
  appSubtitle: {
    fontSize: 12,
    color: Colors.slate[400],
    marginTop: 4,
  },
  formCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 32,
  },
  stepsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 18,
  },
  stepItem: {
    alignItems: "center",
    gap: 6,
    width: 80,
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.slate[100],
    borderWidth: 2,
    borderColor: Colors.slate[200],
    alignItems: "center",
    justifyContent: "center",
  },
  stepCircleLoading: {
    backgroundColor: Colors.brand[50],
    borderColor: Colors.brand[600],
  },
  stepCircleDone: {
    backgroundColor: Colors.emerald[500],
    borderColor: Colors.emerald[500],
  },
  stepCircleError: {
    backgroundColor: Colors.rose[500],
    borderColor: Colors.rose[500],
  },
  stepNum: {
    fontSize: 12,
    fontWeight: "800",
    color: Colors.slate[400],
  },
  stepLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: Colors.slate[500],
    textAlign: "center",
  },
  statusBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  statusLoading: {
    backgroundColor: Colors.brand[50],
    borderColor: Colors.brand[100],
  },
  statusSuccess: {
    backgroundColor: Colors.emerald[50],
    borderColor: Colors.emerald[200],
  },
  statusError: {
    backgroundColor: Colors.rose[50],
    borderColor: Colors.rose[200],
  },
  statusTextWrap: {
    flex: 1,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  errorActions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  retryBtn: {
    flex: 1,
    backgroundColor: Colors.slate[900],
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: "center",
  },
  retryBtnText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: "700",
  },
  offlineBtn: {
    flex: 1,
    backgroundColor: Colors.amber[500],
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: "center",
  },
  offlineBtnText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: "700",
  },
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.slate[600],
    marginBottom: 6,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Colors.slate[50],
    borderWidth: 1,
    borderColor: Colors.slate[200],
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    color: Colors.slate[900],
    padding: 0,
  },
  rememberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: Colors.slate[300],
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: Colors.brand[600],
    borderColor: Colors.brand[600],
  },
  rememberText: {
    fontSize: 12,
    fontWeight: "500",
    color: Colors.slate[600],
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.brand[600],
    paddingVertical: 14,
    borderRadius: 16,
  },
  submitText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.white,
  },
  demoBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: Colors.brand[50],
    borderWidth: 1,
    borderColor: Colors.brand[100],
    paddingVertical: 11,
    borderRadius: 16,
    marginTop: 12,
  },
  demoText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.brand[600],
  },
});

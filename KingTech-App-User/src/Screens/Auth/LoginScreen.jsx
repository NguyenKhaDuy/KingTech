import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
} from "react-native";

import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { GoogleSignin } from "@react-native-google-signin/google-signin";

import { apiPost, saveAuth } from "../../utils/api";
import { showToast } from "../../utils/showToast";
import { connectWebSocket } from "../../utils/stompClient";

const COLORS = {
  primary: "#F97316",
  primaryDark: "#EA580C",
  primaryLight: "#FFF7ED",
  primaryBorder: "#FED7AA",
  white: "#FFFFFF",
  background: "#F8FAFC",
  text: "#0F172A",
  textSecondary: "#475569",
  muted: "#64748B",
  placeholder: "#94A3B8",
  border: "#E2E8F0",
};

export default function LoginScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // State chỉ phục vụ giao diện
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  useEffect(() => {
    GoogleSignin.configure({
      webClientId:
        "706771451235-6fbp4gohpvu5tjtc47gc0jigdnv1beh1.apps.googleusercontent.com",
      offlineAccess: true,
      forceCodeForRefreshToken: true,
    });
  }, []);

  const handleLoginSuccess = async (response) => {
    const data = response?.data?.token ? response.data : response;

    const accessToken = data?.token;

    const refreshToken =
      data?.refreshToken || data?.resfreshToken || data?.refresh_token;

    if (!accessToken) {
      throw new Error("Backend không trả về Access Token");
    }

    if (!refreshToken) {
      throw new Error("Backend không trả về Refresh Token");
    }

    const authData = {
      ...data,
      token: accessToken,
      refreshToken: refreshToken,

      // Tương thích với LoginDTO cũ
      resfreshToken: refreshToken,

      full_name: data.full_name || data.name || "",
    };

    // Lưu cả hai token trước khi chuyển trang
    await saveAuth(authData);

    // Kết nối WebSocket
    connectWebSocket(accessToken).catch((error) => {
      console.log("WEBSOCKET ERROR:", error.message);
    });

    showToast("success", "Đăng nhập thành công");

    const roles = Array.isArray(data.roles) ? data.roles : [];

    if (roles.includes("TECHNICIAN")) {
      navigation.replace("TechnicianMain");
    } else {
      navigation.replace("CustomerMain");
    }
  };

  const handleLogin = async () => {
    if (loading || googleLoading) return;

    if (!email.trim()) {
      showToast("error", "Vui lòng nhập email");
      return;
    }

    if (!password.trim()) {
      showToast("error", "Vui lòng nhập mật khẩu");
      return;
    }

    try {
      setLoading(true);

      const response = await apiPost("/login/", {
        email: email.trim(),
        password,
      });

      await handleLoginSuccess(response);
    } catch (error) {
      console.log("LOGIN ERROR:", error.response?.data || error.message);

      const status = error.response?.status;

      if (status === 401 || status === 400) {
        showToast("error", "Email hoặc mật khẩu không chính xác");
      } else if (!error.response && error.message?.includes("Network")) {
        showToast("error", "Không thể kết nối đến máy chủ");
      } else {
        showToast("error", "Đăng nhập thất bại");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (loading || googleLoading) return;

    try {
      setGoogleLoading(true);

      await GoogleSignin.hasPlayServices();

      // Giữ hành vi chọn lại tài khoản Google
      await GoogleSignin.signOut();

      const googleResponse = await GoogleSignin.signIn();

      const idToken = googleResponse?.data?.idToken ?? googleResponse?.idToken;

      if (!idToken) {
        showToast("error", "Không lấy được Google token");
        return;
      }

      const response = await apiPost("/auth/google-login", {
        token: idToken,
      });

      await handleLoginSuccess(response);
    } catch (error) {

      if (error.code === "SIGN_IN_CANCELLED" || error.code === "12501") {
        return;
      }

      showToast("error", "Đăng nhập Google thất bại");
    } finally {
      setGoogleLoading(false);
    }
  };

  const isBusy = loading || googleLoading;

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top", "right", "bottom", "left"]}
    >
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 12) + 20 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          <View style={styles.brandSection}>
            <View style={styles.decorativeCircleOne} />
            <View style={styles.decorativeCircleTwo} />

            <View style={styles.logoContainer}>
              <Image
                source={require("../../../assets/logo.png")}
                style={styles.logo}
              />
            </View>

            <Text style={styles.brandName}>
              King
              <Text style={styles.brandAccent}>Tech</Text>
            </Text>

            <Text style={styles.brandSubtitle}>HOME SERVICE PLATFORM</Text>
          </View>

          <View style={styles.formSection}>
            <View style={styles.formHeader}>
              <Text style={styles.title}>Chào mừng trở lại!</Text>

              <Text style={styles.subtitle}>
                Đăng nhập để tiếp tục sử dụng dịch vụ KingTech.
              </Text>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Địa chỉ email</Text>

              <View
                style={[
                  styles.inputWrapper,
                  focusedField === "email" && styles.inputFocused,
                  isBusy && styles.inputDisabled,
                ]}
              >
                <Ionicons
                  name="mail-outline"
                  size={21}
                  color={
                    focusedField === "email"
                      ? COLORS.primary
                      : COLORS.placeholder
                  }
                />

                <TextInput
                  style={styles.input}
                  placeholder="Nhập địa chỉ email"
                  placeholderTextColor={COLORS.placeholder}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  editable={!isBusy}
                  onFocus={() => setFocusedField("email")}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Mật khẩu</Text>

              <View
                style={[
                  styles.inputWrapper,
                  focusedField === "password" && styles.inputFocused,
                  isBusy && styles.inputDisabled,
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={21}
                  color={
                    focusedField === "password"
                      ? COLORS.primary
                      : COLORS.placeholder
                  }
                />

                <TextInput
                  style={styles.input}
                  placeholder="Nhập mật khẩu"
                  placeholderTextColor={COLORS.placeholder}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="current-password"
                  editable={!isBusy}
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                />

                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowPassword((previous) => !previous)}
                  disabled={isBusy}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"
                  }
                  hitSlop={8}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={22}
                    color={COLORS.muted}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.forgotPasswordContainer}>
              <TouchableOpacity
                onPress={() => {
                  navigation.navigate("ForgotPassword", {
                    email: email.trim(),
                  });
                }}
                disabled={isBusy}
                activeOpacity={0.7}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.forgotPasswordText,
                    isBusy && styles.disabledBtn,
                  ]}
                >
                  Quên mật khẩu?
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.loginBtn, isBusy && styles.disabledBtn]}
              onPress={handleLogin}
              disabled={isBusy}
              activeOpacity={0.85}
              accessibilityRole="button"
            >
              {loading ? (
                <View style={styles.buttonContent}>
                  <ActivityIndicator size="small" color={COLORS.white} />

                  <Text style={styles.loginText}>Đang đăng nhập...</Text>
                </View>
              ) : (
                <View style={styles.buttonContent}>
                  <Text style={styles.loginText}>Đăng nhập</Text>

                  <Ionicons
                    name="arrow-forward"
                    size={20}
                    color={COLORS.white}
                  />
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.dividerContainer}>
              <View style={styles.divider} />

              <Text style={styles.dividerText}>Hoặc tiếp tục với</Text>

              <View style={styles.divider} />
            </View>

            <TouchableOpacity
              style={[styles.googleBtn, isBusy && styles.disabledBtn]}
              onPress={handleGoogleLogin}
              disabled={isBusy}
              activeOpacity={0.8}
              accessibilityRole="button"
            >
              {googleLoading ? (
                <View style={styles.buttonContent}>
                  <ActivityIndicator size="small" color={COLORS.primary} />

                  <Text style={styles.googleText}>Đang kết nối Google...</Text>
                </View>
              ) : (
                <>
                  <Image
                    source={require("../../../assets/google.png")}
                    style={styles.googleIcon}
                  />

                  <Text style={styles.googleText}>Đăng nhập với Google</Text>
                </>
              )}
            </TouchableOpacity>

            <View style={styles.registerContainer}>
              <Text style={styles.footer}>
                Chưa có tài khoản?{" "}
                <Text
                  style={[styles.link, isBusy && styles.disabledBtn]}
                  onPress={() => {
                    if (!isBusy) {
                      navigation.navigate("Register");
                    }
                  }}
                >
                  Đăng ký ngay
                </Text>
              </Text>
            </View>

            <View style={styles.securityContainer}>
              <View style={styles.securityContent}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={17}
                  color={COLORS.muted}
                />

                <Text style={styles.securityText}>
                  Bảo mật thông tin tài khoản
                </Text>
              </View>

              <Text style={styles.copyright}>
                © {new Date().getFullYear()} KingTech
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  // Nội dung có thể cuộn và luôn chừa khoảng trống phía dưới
  // để không bị thanh điều hướng Android che khuất.
  scrollContent: {
    flexGrow: 1,
    backgroundColor: COLORS.white,
  },

  // BRAND HEADER

  brandSection: {
    position: "relative",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 32,
    paddingBottom: 42,
    paddingHorizontal: 24,
    backgroundColor: COLORS.primaryLight,
  },

  decorativeCircleOne: {
    position: "absolute",
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: "#FFEDD5",
    top: -125,
    right: -85,
  },

  decorativeCircleTwo: {
    position: "absolute",
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: "#FFEDD5",
    bottom: -105,
    left: -55,
  },

  logoContainer: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,

    shadowColor: COLORS.primaryDark,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },

  logo: {
    width: 58,
    height: 58,
    resizeMode: "contain",
  },

  brandName: {
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -1.3,
    color: COLORS.text,
  },

  brandAccent: {
    color: COLORS.primary,
  },

  brandSubtitle: {
    marginTop: 6,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    color: COLORS.primaryDark,
  },

  // FORM CONTAINER

  formSection: {
    flexGrow: 1,
    marginTop: -18,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 20,
  },

  formHeader: {
    marginBottom: 28,
  },

  title: {
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -0.8,
    color: COLORS.text,
  },

  subtitle: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 22,
    color: COLORS.muted,
  },

  // INPUT

  fieldGroup: {
    marginBottom: 19,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.textSecondary,
    marginBottom: 9,
  },

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 56,
    paddingHorizontal: 15,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },

  inputFocused: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },

  inputDisabled: {
    opacity: 0.65,
  },

  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 54,
    marginLeft: 12,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
  },

  eyeButton: {
    padding: 4,
    marginLeft: 5,
    alignItems: "center",
    justifyContent: "center",
  },

  forgotPasswordContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: -6,
    marginBottom: 18,
  },

  forgotPasswordText: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.primaryDark,
  },

  // LOGIN BUTTON

  loginBtn: {
    marginTop: 8,
    minHeight: 56,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 15,

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },

  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  loginText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "700",
  },

  disabledBtn: {
    opacity: 0.6,
  },

  // DIVIDER

  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 25,
    gap: 13,
  },

  divider: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },

  dividerText: {
    fontSize: 12,
    fontWeight: "500",
    color: COLORS.placeholder,
  },

  // GOOGLE BUTTON

  googleBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
    paddingHorizontal: 15,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },

  googleIcon: {
    width: 23,
    height: 23,
    marginRight: 11,
    resizeMode: "contain",
  },

  googleText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },

  // REGISTER

  registerContainer: {
    marginTop: 25,
    marginBottom: 24,
    alignItems: "center",
  },

  footer: {
    textAlign: "center",
    fontSize: 14,
    lineHeight: 23,
    color: COLORS.muted,
  },

  link: {
    fontSize: 14,
    color: COLORS.primaryDark,
    fontWeight: "700",
  },

  // SECURITY FOOTER

  securityContainer: {
    marginTop: 4,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    alignItems: "center",
    gap: 9,
  },

  securityContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },

  securityText: {
    fontSize: 12,
    color: COLORS.muted,
  },

  copyright: {
    fontSize: 11,
    color: COLORS.placeholder,
  },
});

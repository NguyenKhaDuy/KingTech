import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { showToast } from "../../../utils/showToast";
import { apiPost, getToken } from "../../../utils/api";

const COLORS = {
  primary: "#FF6B00",
  primaryLight: "#FFF1E6",

  background: "#F4F6F9",
  white: "#FFFFFF",

  text: "#172033",
  subText: "#64748B",
  placeholder: "#94A3B8",

  border: "#E2E8F0",

  green: "#16A34A",
  greenLight: "#ECFDF3",

  red: "#EF4444",
  redLight: "#FEF2F2",
};

// Ô NHẬP MẬT KHẨU
function PasswordInput({
  label,
  placeholder,
  value,
  onChangeText,
  editable = true,
  error = false,
  icon = "lock-closed-outline",
  inputRef,
  onSubmitEditing,
  returnKeyType = "next",
}) {
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>
        {label}
        <Text style={styles.required}> *</Text>
      </Text>

      <View
        style={[
          styles.inputWrapper,
          focused && styles.inputFocused,
          error && styles.inputError,
          !editable && styles.inputDisabled,
        ]}
      >
        <Ionicons
          name={icon}
          size={20}
          color={
            error ? COLORS.red : focused ? COLORS.primary : COLORS.placeholder
          }
        />

        <TextInput
          ref={inputRef}
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={COLORS.placeholder}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          editable={editable}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          selectionColor={COLORS.primary}
        />

        <TouchableOpacity
          style={styles.eyeButton}
          onPress={() => setVisible((prev) => !prev)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        >
          <Ionicons
            name={visible ? "eye-off-outline" : "eye-outline"}
            size={21}
            color={COLORS.subText}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// MÀN HÌNH ĐỔI MẬT KHẨU
export default function ChangePasswordScreen({ navigation, route }) {
  const email = String(route?.params?.email ?? "").trim();

  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [loading, setLoading] = useState(false);

  const newPasswordRef = useRef(null);
  const confirmPasswordRef = useRef(null);
  const submittingRef = useRef(false);

  const hasConfirmation = confirmPass.length > 0;

  const passwordMatched = newPass.length > 0 && newPass === confirmPass;

  const passwordMismatch = hasConfirmation && !passwordMatched;

  const samePassword = oldPass.length > 0 && oldPass === newPass;

  // KIỂM TRA DỮ LIỆU
  const validateForm = () => {
    if (!email) {
      showToast("error", "Không tìm thấy email tài khoản");
      return false;
    }

    if (!oldPass) {
      showToast("error", "Vui lòng nhập mật khẩu hiện tại");
      return false;
    }

    if (!newPass) {
      showToast("error", "Vui lòng nhập mật khẩu mới");
      return false;
    }

    if (!confirmPass) {
      showToast("error", "Vui lòng xác nhận mật khẩu mới");
      return false;
    }

    if (newPass !== confirmPass) {
      showToast("error", "Mật khẩu xác nhận không khớp");
      return false;
    }

    if (oldPass === newPass) {
      showToast("error", "Mật khẩu mới phải khác mật khẩu cũ");
      return false;
    }

    return true;
  };

  // GỬI YÊU CẦU ĐỔI MẬT KHẨU
  const handleSubmit = async () => {
    if (submittingRef.current || loading) return;

    Keyboard.dismiss();

    if (!validateForm()) return;

    submittingRef.current = true;
    setLoading(true);

    try {
      const token = await getToken();

      if (!token) {
        showToast(
          "error",
          "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại",
        );
        return;
      }

      const response = await apiPost("/changepassword/", {
        old_password: oldPass,
        new_password: newPass,
        email,
      });

      // Kiểm tra lỗi nghiệp vụ từ backend
      const responseStatus = String(
        response?.httpStatus ?? response?.status ?? "",
      )
        .trim()
        .toUpperCase();

      const errorStatuses = [
        "BAD_REQUEST",
        "UNAUTHORIZED",
        "FORBIDDEN",
        "NOT_FOUND",
        "CONFLICT",
        "UNPROCESSABLE_ENTITY",
        "INTERNAL_SERVER_ERROR",
        "FAILED",
        "ERROR",
      ];

      if (
        response?.success === false ||
        errorStatuses.includes(responseStatus) ||
        Number(responseStatus) >= 400
      ) {
        throw new Error(response?.message || "Không thể gửi OTP");
      }

      showToast("success", "Mã OTP đã được gửi");

      navigation.navigate("OtpScreen", {
        email,
        type: "CHANGE_PASSWORD",
      });
    } catch (error) {
      const data = error?.response?.data;

      const message =
        (typeof data === "string" ? data : data?.message || data?.error) ||
        error?.message ||
        "Không thể gửi OTP";

      showToast("error", String(message));
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top", "bottom", "left", "right"]}
    >
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.75}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <Ionicons name="arrow-back" size={23} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Đổi mật khẩu</Text>

          <Text style={styles.headerSubtitle}>Bảo mật tài khoản</Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons
            name="shield-checkmark-outline"
            size={23}
            color={COLORS.primary}
          />
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View style={styles.intro}>
            <View style={styles.introIconOuter}>
              <View style={styles.introIcon}>
                <Ionicons
                  name="lock-closed-outline"
                  size={32}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.introBadge}>
                <Ionicons
                  name="shield-checkmark"
                  size={15}
                  color={COLORS.white}
                />
              </View>
            </View>

            <Text style={styles.introTitle}>Thay đổi mật khẩu</Text>

            <Text style={styles.introDescription}>
              Cập nhật mật khẩu mới để tăng cường bảo mật cho tài khoản KingTech
              của bạn.
            </Text>
          </View>
          <View style={styles.accountCard}>
            <View style={styles.accountIcon}>
              <Ionicons name="mail-outline" size={21} color={COLORS.primary} />
            </View>

            <View style={styles.accountInfo}>
              <Text style={styles.accountLabel}>Tài khoản đang sử dụng</Text>

              <Text style={styles.accountEmail} numberOfLines={1}>
                {email || "Chưa có thông tin email"}
              </Text>
            </View>

            <View style={styles.accountLock}>
              <Ionicons name="lock-closed" size={15} color={COLORS.subText} />
            </View>
          </View>

          <View style={styles.formCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Ionicons name="key-outline" size={20} color={COLORS.primary} />
              </View>

              <View style={styles.sectionInfo}>
                <Text style={styles.sectionTitle}>Thông tin mật khẩu</Text>

                <Text style={styles.sectionSubtitle}>
                  Nhập đầy đủ thông tin bên dưới
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <PasswordInput
              label="Mật khẩu hiện tại"
              placeholder="Nhập mật khẩu hiện tại"
              value={oldPass}
              onChangeText={setOldPass}
              editable={!loading}
              onSubmitEditing={() => newPasswordRef.current?.focus()}
            />

            <PasswordInput
              label="Mật khẩu mới"
              placeholder="Nhập mật khẩu mới"
              value={newPass}
              onChangeText={setNewPass}
              editable={!loading}
              icon="key-outline"
              error={samePassword}
              inputRef={newPasswordRef}
              onSubmitEditing={() => confirmPasswordRef.current?.focus()}
            />

            {samePassword && (
              <View style={styles.validationRow}>
                <Ionicons
                  name="alert-circle-outline"
                  size={15}
                  color={COLORS.red}
                />

                <Text style={styles.errorText}>
                  Mật khẩu mới phải khác mật khẩu hiện tại.
                </Text>
              </View>
            )}

            <PasswordInput
              label="Xác nhận mật khẩu mới"
              placeholder="Nhập lại mật khẩu mới"
              value={confirmPass}
              onChangeText={setConfirmPass}
              editable={!loading}
              error={passwordMismatch}
              inputRef={confirmPasswordRef}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
            />

            {hasConfirmation && (
              <View
                style={[
                  styles.matchBox,
                  {
                    backgroundColor: passwordMatched
                      ? COLORS.greenLight
                      : COLORS.redLight,
                  },
                ]}
              >
                <Ionicons
                  name={
                    passwordMatched
                      ? "checkmark-circle"
                      : "alert-circle-outline"
                  }
                  size={17}
                  color={passwordMatched ? COLORS.green : COLORS.red}
                />

                <Text
                  style={[
                    styles.matchText,
                    {
                      color: passwordMatched ? COLORS.green : COLORS.red,
                    },
                  ]}
                >
                  {passwordMatched
                    ? "Mật khẩu xác nhận đã khớp"
                    : "Mật khẩu xác nhận chưa khớp"}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.securityCard}>
            <View style={styles.securityIcon}>
              <Ionicons
                name="shield-checkmark-outline"
                size={23}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.securityInfo}>
              <Text style={styles.securityTitle}>Xác thực bảo mật</Text>

              <Text style={styles.securityDescription}>
                Sau khi tiếp tục, mã OTP sẽ được gửi đến email tài khoản để xác
                nhận yêu cầu thay đổi mật khẩu.
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitDisabled]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.85}
            accessibilityRole="button"
          >
            {loading ? (
              <>
                <ActivityIndicator size="small" color={COLORS.white} />

                <Text style={styles.submitText}>Đang gửi mã OTP...</Text>
              </>
            ) : (
              <>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={21}
                  color={COLORS.white}
                />

                <Text style={styles.submitText}>Tiếp tục xác thực</Text>

                <Ionicons name="arrow-forward" size={19} color={COLORS.white} />
              </>
            )}
          </TouchableOpacity>
          
          <View style={styles.footer}>
            <Ionicons
              name="lock-closed-outline"
              size={14}
              color={COLORS.placeholder}
            />

            <Text style={styles.footerText}>
              Không chia sẻ mật khẩu hoặc mã OTP với người khác
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // ROOT
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 12,
  },

  // HEADER
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 12,
    gap: 12,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },

  headerInfo: {
    flex: 1,
    minWidth: 0,
  },

  headerTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: COLORS.text,
  },

  headerSubtitle: {
    fontSize: 12,
    color: COLORS.subText,
    marginTop: 3,
  },

  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  // INTRO
  intro: {
    alignItems: "center",
    marginBottom: 22,
    paddingHorizontal: 10,
  },

  introIconOuter: {
    width: 82,
    height: 82,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },

  introIcon: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  introBadge: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 27,
    height: 27,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    borderWidth: 3,
    borderColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
  },

  introTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.text,
    textAlign: "center",
  },

  introDescription: {
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.subText,
    textAlign: "center",
    marginTop: 8,
  },

  // ACCOUNT
  accountCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 12,
    marginBottom: 16,
  },

  accountIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  accountInfo: {
    flex: 1,
    minWidth: 0,
  },

  accountLabel: {
    fontSize: 11,
    color: COLORS.subText,
    marginBottom: 5,
  },

  accountEmail: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
  },

  accountLock: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },

  // FORM CARD
  formCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 16,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  sectionIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  sectionInfo: {
    flex: 1,
    minWidth: 0,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.text,
  },

  sectionSubtitle: {
    fontSize: 11,
    color: COLORS.subText,
    marginTop: 4,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginTop: 15,
    marginBottom: 18,
  },

  // INPUT
  inputGroup: {
    marginBottom: 15,
  },

  label: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 8,
  },

  required: {
    color: COLORS.red,
  },

  inputWrapper: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    paddingLeft: 13,
    paddingRight: 6,
    gap: 10,
  },

  inputFocused: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.primary,
  },

  inputError: {
    borderColor: COLORS.red,
    backgroundColor: "#FFFBFB",
  },

  inputDisabled: {
    opacity: 0.7,
  },

  input: {
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: 12,
    paddingHorizontal: 0,
  },

  eyeButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },

  // VALIDATION
  validationRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    marginTop: -7,
    marginBottom: 13,
  },

  errorText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.red,
  },

  matchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 10,
    marginTop: -3,
  },

  matchText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
  },

  // SECURITY
  securityCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: COLORS.primaryLight,
    borderRadius: 16,
    padding: 14,
    gap: 12,
    marginBottom: 18,
  },

  securityIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },

  securityInfo: {
    flex: 1,
    minWidth: 0,
  },

  securityTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.primary,
    marginBottom: 5,
  },

  securityDescription: {
    fontSize: 12,
    lineHeight: 19,
    color: "#9A633B",
  },

  // SUBMIT
  submitButton: {
    minHeight: 53,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 15,
    gap: 10,

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 3,
  },

  submitDisabled: {
    opacity: 0.65,
  },

  submitText: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.white,
  },

  // FOOTER
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 15,
    paddingHorizontal: 8,
  },

  footerText: {
    flexShrink: 1,
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.placeholder,
    textAlign: "center",
  },
});

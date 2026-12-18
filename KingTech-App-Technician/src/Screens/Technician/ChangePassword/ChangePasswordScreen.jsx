import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Keyboard,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { showToast } from "../../../utils/showToast";
import { apiPost, getToken } from "../../../utils/api";

const COLORS = {
  primary: "#F97316",
  primaryDark: "#EA580C",
  primaryLight: "#FFF7ED",
  background: "#F8FAFC",
  white: "#FFFFFF",
  text: "#172033",
  secondary: "#64748B",
  muted: "#94A3B8",
  border: "#E8EDF3",
  success: "#16A34A",
  danger: "#DC2626",
};

export default function ChangePasswordScreen({ navigation, route }) {
  const email = String(route?.params?.email ?? "")
    .trim()
    .toLowerCase();

  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);

  const passwordValid = newPass.length >= 8;
  const passwordMatch = confirmPass.length > 0 && newPass === confirmPass;

  const handleBack = () => {
    if (loading) return;

    Keyboard.dismiss();
    navigation.goBack();
  };

  const handleSubmit = async () => {
    if (loading) return;

    Keyboard.dismiss();

    if (!email) {
      showToast("error", "Không tìm thấy email tài khoản");
      return;
    }

    if (!oldPass || !newPass || !confirmPass) {
      showToast("error", "Vui lòng nhập đầy đủ thông tin mật khẩu");
      return;
    }

    if (newPass.length < 8) {
      showToast("error", "Mật khẩu mới phải có ít nhất 8 ký tự");
      return;
    }

    if (newPass !== confirmPass) {
      showToast("error", "Mật khẩu xác nhận không khớp");
      return;
    }

    if (oldPass === newPass) {
      showToast("error", "Mật khẩu mới phải khác mật khẩu cũ");
      return;
    }

    try {
      setLoading(true);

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

      if (response?.success === false) {
        throw new Error(response?.message || "Không thể gửi OTP");
      }

      showToast("success", "OTP đã được gửi");

      navigation.navigate("OtpScreen", {
        email,
        type: "CHANGE_PASSWORD",
      });
    } catch (err) {

      const serverData = err?.response?.data;

      const message =
        (typeof serverData === "string"
          ? serverData
          : (serverData?.message ?? serverData?.error)) ||
        err?.message ||
        "Không thể gửi OTP";

      showToast("error", String(message));
    } finally {
      setLoading(false);
    }
  };

  const renderPasswordInput = ({
    label,
    placeholder,
    value,
    onChangeText,
    visible,
    setVisible,
    last = false,
  }) => (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>
        {label}
        <Text style={styles.required}> *</Text>
      </Text>

      <View style={styles.inputWrapper}>
        <Ionicons name="lock-closed-outline" size={20} color={COLORS.muted} />

        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={COLORS.muted}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
          returnKeyType={last ? "done" : "next"}
          onSubmitEditing={last ? handleSubmit : undefined}
          maxLength={128}
        />

        <TouchableOpacity
          onPress={() => setVisible(!visible)}
          disabled={loading}
          activeOpacity={0.7}
          style={styles.eyeButton}
        >
          <Ionicons
            name={visible ? "eye-off-outline" : "eye-outline"}
            size={21}
            color={COLORS.secondary}
          />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar
        backgroundColor={COLORS.background}
        barStyle="dark-content"
        translucent={false}
      />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          disabled={loading}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={23} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Đổi mật khẩu</Text>

          <Text style={styles.headerSubtitle}>Bảo mật tài khoản KingTech</Text>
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
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
        >
          <View style={styles.intro}>
            <View style={styles.introIcon}>
              <Ionicons name="key-outline" size={37} color={COLORS.primary} />
            </View>

            <Text style={styles.introTitle}>Thay đổi mật khẩu</Text>

            <Text style={styles.introDescription}>
              Hãy tạo mật khẩu mới để bảo vệ tài khoản. KingTech sẽ gửi mã OTP
              để xác thực trước khi hoàn tất thay đổi.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>TÀI KHOẢN</Text>

            <View style={styles.emailCard}>
              <View style={styles.emailIcon}>
                <Ionicons name="mail" size={20} color={COLORS.secondary} />
              </View>

              <View style={styles.emailContent}>
                <Text style={styles.emailLabel}>Email tài khoản</Text>

                <Text style={styles.emailValue} numberOfLines={2}>
                  {email || "Chưa có email"}
                </Text>
              </View>

              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark" size={16} color={COLORS.success} />
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>THÔNG TIN MẬT KHẨU</Text>

            {renderPasswordInput({
              label: "Mật khẩu hiện tại",
              placeholder: "Nhập mật khẩu hiện tại",
              value: oldPass,
              onChangeText: setOldPass,
              visible: showOld,
              setVisible: setShowOld,
            })}

            {renderPasswordInput({
              label: "Mật khẩu mới",
              placeholder: "Nhập mật khẩu mới",
              value: newPass,
              onChangeText: setNewPass,
              visible: showNew,
              setVisible: setShowNew,
            })}

            {newPass.length > 0 && (
              <View style={styles.passwordHint}>
                <Ionicons
                  name={
                    passwordValid
                      ? "checkmark-circle"
                      : "information-circle-outline"
                  }
                  size={16}
                  color={passwordValid ? COLORS.success : COLORS.secondary}
                />

                <Text
                  style={[
                    styles.passwordHintText,
                    passwordValid && styles.passwordHintSuccess,
                  ]}
                >
                  {passwordValid
                    ? "Độ dài mật khẩu hợp lệ"
                    : "Mật khẩu cần ít nhất 8 ký tự"}
                </Text>
              </View>
            )}

            {renderPasswordInput({
              label: "Xác nhận mật khẩu mới",
              placeholder: "Nhập lại mật khẩu mới",
              value: confirmPass,
              onChangeText: setConfirmPass,
              visible: showConfirm,
              setVisible: setShowConfirm,
              last: true,
            })}

            {confirmPass.length > 0 && (
              <View style={styles.passwordHint}>
                <Ionicons
                  name={
                    passwordMatch ? "checkmark-circle" : "close-circle-outline"
                  }
                  size={16}
                  color={passwordMatch ? COLORS.success : COLORS.danger}
                />

                <Text
                  style={[
                    styles.passwordHintText,
                    passwordMatch && styles.passwordHintSuccess,
                    !passwordMatch && styles.passwordHintError,
                  ]}
                >
                  {passwordMatch
                    ? "Mật khẩu xác nhận trùng khớp"
                    : "Mật khẩu xác nhận không khớp"}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.noticeCard}>
            <View style={styles.noticeIcon}>
              <Ionicons
                name="shield-checkmark-outline"
                size={22}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.noticeContent}>
              <Text style={styles.noticeTitle}>Bảo mật tài khoản</Text>

              <Text style={styles.noticeDescription}>
                Không chia sẻ mật khẩu hoặc mã OTP cho bất kỳ ai. Mã OTP sẽ được
                gửi đến email tài khoản để xác minh yêu cầu.
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitDisabled]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <>
                <ActivityIndicator color={COLORS.white} />

                <Text style={styles.submitText}>Đang gửi yêu cầu...</Text>
              </>
            ) : (
              <>
                <Ionicons
                  name="lock-closed-outline"
                  size={19}
                  color={COLORS.white}
                />

                <Text style={styles.submitText}>Tiếp tục xác thực OTP</Text>

                <Ionicons name="arrow-forward" size={19} color={COLORS.white} />
              </>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Ionicons
              name="lock-closed-outline"
              size={14}
              color={COLORS.muted}
            />

            <Text style={styles.footerText}>
              Thông tin tài khoản của bạn luôn được bảo vệ
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  keyboardContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // HEADER
  header: {
    height: 76,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },

  headerContent: {
    flex: 1,
    marginLeft: 13,
  },

  headerTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "800",
  },

  headerSubtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 4,
  },

  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  // CONTENT
  content: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    paddingHorizontal: 19,
    paddingTop: 25,
    paddingBottom: 35,
  },

  // INTRO
  intro: {
    alignItems: "center",
    marginBottom: 28,
  },

  introIcon: {
    width: 76,
    height: 76,
    borderRadius: 25,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },

  introTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
  },

  introDescription: {
    color: COLORS.secondary,
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 9,
    paddingHorizontal: 8,
  },

  // SECTION
  section: {
    marginBottom: 23,
  },

  sectionTitle: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 13,
  },

  // EMAIL
  emailCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 17,
    padding: 14,
  },

  emailIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },

  emailContent: {
    flex: 1,
    marginLeft: 12,
  },

  emailLabel: {
    color: COLORS.muted,
    fontSize: 11,
    marginBottom: 5,
  },

  emailValue: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },

  verifiedBadge: {
    width: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: "#DCFCE7",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },

  // PASSWORD INPUT
  fieldGroup: {
    marginBottom: 18,
  },

  fieldLabel: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 9,
  },

  required: {
    color: COLORS.danger,
  },

  inputWrapper: {
    height: 55,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    paddingHorizontal: 14,
  },

  input: {
    flex: 1,
    height: "100%",
    marginLeft: 11,
    color: COLORS.text,
    fontSize: 14,
    paddingVertical: 0,
  },

  eyeButton: {
    width: 35,
    height: 42,
    justifyContent: "center",
    alignItems: "center",
  },

  // PASSWORD HINT
  passwordHint: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: -9,
    marginBottom: 15,
    marginLeft: 3,
    gap: 6,
  },

  passwordHintText: {
    color: COLORS.secondary,
    fontSize: 11,
  },

  passwordHintSuccess: {
    color: COLORS.success,
  },

  passwordHintError: {
    color: COLORS.danger,
  },

  // NOTICE
  noticeCard: {
    flexDirection: "row",
    backgroundColor: COLORS.primaryLight,
    borderRadius: 16,
    padding: 15,
    marginBottom: 24,
  },

  noticeIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
  },

  noticeContent: {
    flex: 1,
    marginLeft: 11,
  },

  noticeTitle: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: "800",
  },

  noticeDescription: {
    color: "#9A5B2B",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },

  // BUTTON
  submitButton: {
    minHeight: 55,
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    gap: 10,

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.18,
    shadowRadius: 9,
    elevation: 4,
  },

  submitDisabled: {
    opacity: 0.7,
  },

  submitText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },

  // FOOTER
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 19,
    gap: 6,
  },

  footerText: {
    color: COLORS.muted,
    fontSize: 11,
  },
});

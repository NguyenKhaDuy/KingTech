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

import { apiPut } from "../../../utils/api";
import { showToast } from "../../../utils/showToast";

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

export default function ChangeEmailScreen({ navigation, route }) {
  const currentEmail = String(route?.params?.email ?? "")
    .trim()
    .toLowerCase();

  const [newEmail, setNewEmail] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const normalizedNewEmail = newEmail.trim().toLowerCase();
  const normalizedConfirmEmail = confirmEmail.trim().toLowerCase();

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const isEmailValid = emailPattern.test(normalizedNewEmail);

  const isConfirmValid =
    normalizedConfirmEmail.length > 0 &&
    normalizedNewEmail === normalizedConfirmEmail;

  const handleBack = () => {
    if (loading) return;

    Keyboard.dismiss();
    navigation.goBack();
  };

  const handleSubmit = async () => {
    if (loading) return;

    Keyboard.dismiss();

    if (!currentEmail) {
      showToast("error", "Không tìm thấy email hiện tại");
      return;
    }

    if (!normalizedNewEmail) {
      showToast("error", "Vui lòng nhập email mới");
      return;
    }

    if (!emailPattern.test(normalizedNewEmail)) {
      showToast("error", "Email mới không hợp lệ");
      return;
    }

    if (!normalizedConfirmEmail) {
      showToast("error", "Vui lòng xác nhận email mới");
      return;
    }

    if (normalizedNewEmail !== normalizedConfirmEmail) {
      showToast("error", "Email xác nhận không khớp");
      return;
    }

    if (normalizedNewEmail === currentEmail) {
      showToast("error", "Email mới phải khác email hiện tại");
      return;
    }

    try {
      setLoading(true);

      const result = await apiPut("/email", {
        old_email: currentEmail,
        new_email: normalizedNewEmail,
      });

      if (result?.success === false) {
        throw new Error(result?.message || "Không thể gửi OTP");
      }

      showToast("success", "OTP đã được gửi về email");

      navigation.navigate("OtpScreen", {
        email: currentEmail,
        type: "UPDATE_EMAIL",
      });
    } catch (err) {
      const data = err?.response?.data;

      const message =
        (typeof data === "string" ? data : (data?.message ?? data?.error)) ||
        err?.message ||
        "Không thể gửi OTP";

      showToast("error", String(message));
    } finally {
      setLoading(false);
    }
  };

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
          <Text style={styles.headerTitle}>Đổi địa chỉ email</Text>

          <Text style={styles.headerSubtitle}>
            Cập nhật thông tin tài khoản
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons name="mail-outline" size={22} color={COLORS.primary} />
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
              <Ionicons
                name="mail-open-outline"
                size={36}
                color={COLORS.primary}
              />
            </View>

            <Text style={styles.introTitle}>Thay đổi email của bạn</Text>

            <Text style={styles.introDescription}>
              Nhập địa chỉ email mới. KingTech sẽ gửi mã OTP để xác thực trước
              khi cập nhật tài khoản.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>EMAIL HIỆN TẠI</Text>

            <View style={styles.currentEmailCard}>
              <View style={styles.inputIcon}>
                <Ionicons name="mail" size={20} color={COLORS.secondary} />
              </View>

              <View style={styles.currentEmailContent}>
                <Text style={styles.currentEmailLabel}>
                  Địa chỉ đang sử dụng
                </Text>

                <Text style={styles.currentEmailValue} numberOfLines={2}>
                  {currentEmail || "Chưa có email"}
                </Text>
              </View>

              <View style={styles.verifiedBadge}>
                <Ionicons name="lock-closed" size={14} color={COLORS.success} />
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>EMAIL MỚI</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>
                Địa chỉ email mới
                <Text style={styles.required}> *</Text>
              </Text>

              <View style={styles.inputWrapper}>
                <Ionicons name="mail-outline" size={20} color={COLORS.muted} />

                <TextInput
                  style={styles.input}
                  placeholder="example@gmail.com"
                  placeholderTextColor={COLORS.muted}
                  value={newEmail}
                  onChangeText={setNewEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                  returnKeyType="next"
                  maxLength={254}
                />

                {isEmailValid && (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={COLORS.success}
                  />
                )}
              </View>

              {normalizedNewEmail.length > 0 && !isEmailValid && (
                <Text style={styles.errorHint}>Email không đúng định dạng</Text>
              )}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>
                Xác nhận email mới
                <Text style={styles.required}> *</Text>
              </Text>

              <View style={styles.inputWrapper}>
                <Ionicons
                  name="mail-unread-outline"
                  size={20}
                  color={COLORS.muted}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Nhập lại email mới"
                  placeholderTextColor={COLORS.muted}
                  value={confirmEmail}
                  onChangeText={setConfirmEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                  returnKeyType="done"
                  maxLength={254}
                  onSubmitEditing={handleSubmit}
                />

                {isConfirmValid && (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={COLORS.success}
                  />
                )}
              </View>

              {normalizedConfirmEmail.length > 0 &&
                normalizedNewEmail !== normalizedConfirmEmail && (
                  <Text style={styles.errorHint}>
                    Hai địa chỉ email không trùng khớp
                  </Text>
                )}
            </View>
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
              <Text style={styles.noticeTitle}>Xác thực bảo mật</Text>

              <Text style={styles.noticeDescription}>
                Sau khi gửi yêu cầu, mã OTP sẽ được gửi đến email hiện tại để
                xác minh việc thay đổi.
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
                <Ionicons name="send-outline" size={19} color={COLORS.white} />

                <Text style={styles.submitText}>Gửi mã xác thực OTP</Text>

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
    marginBottom: 12,
  },

  // CURRENT EMAIL
  currentEmailCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 17,
    padding: 14,
  },

  inputIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },

  currentEmailContent: {
    flex: 1,
    marginLeft: 12,
  },

  currentEmailLabel: {
    color: COLORS.muted,
    fontSize: 11,
    marginBottom: 5,
  },

  currentEmailValue: {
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

  // INPUT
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

  errorHint: {
    color: COLORS.danger,
    fontSize: 11,
    marginTop: 7,
    marginLeft: 3,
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

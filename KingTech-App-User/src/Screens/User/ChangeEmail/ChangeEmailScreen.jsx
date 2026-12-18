import React, { useState, useRef } from "react";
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

import { apiPut } from "../../../utils/api";
import { showToast } from "../../../utils/showToast";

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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// COMPONENT NHẬP EMAIL
function EmailInput({
  label,
  placeholder,
  value,
  onChangeText,
  editable = true,
  error = false,
  valid = false,
  icon = "mail-outline",
  inputRef,
  returnKeyType = "next",
  onSubmitEditing,
}) {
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
          valid && styles.inputValid,
          error && styles.inputError,
          !editable && styles.inputDisabled,
        ]}
      >
        <Ionicons
          name={icon}
          size={20}
          color={
            error
              ? COLORS.red
              : valid
                ? COLORS.green
                : focused
                  ? COLORS.primary
                  : COLORS.placeholder
          }
        />

        <TextInput
          ref={inputRef}
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={COLORS.placeholder}
          value={value}
          onChangeText={onChangeText}
          keyboardType="email-address"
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

        {valid ? (
          <Ionicons name="checkmark-circle" size={21} color={COLORS.green} />
        ) : value.length > 0 && editable ? (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={() => onChangeText("")}
            activeOpacity={0.7}
            accessibilityLabel="Xóa nội dung email"
          >
            <Ionicons
              name="close-circle"
              size={19}
              color={COLORS.placeholder}
            />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

// MÀN HÌNH ĐỔI EMAIL
export default function ChangeEmailScreen({ navigation, route }) {
  const currentEmail = String(route?.params?.email ?? "").trim();

  const [newEmail, setNewEmail] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const confirmEmailRef = useRef(null);
  const submittingRef = useRef(false);

  const normalizedNewEmail = newEmail.trim();
  const normalizedConfirmEmail = confirmEmail.trim();

  // KIỂM TRA EMAIL
  const isValidEmail = EMAIL_PATTERN.test(normalizedNewEmail);

  const hasNewEmail = normalizedNewEmail.length > 0;

  const hasConfirmEmail = normalizedConfirmEmail.length > 0;

  const sameEmail =
    hasNewEmail &&
    normalizedNewEmail.toLowerCase() === currentEmail.toLowerCase();

  const emailMatched =
    hasConfirmEmail && normalizedNewEmail === normalizedConfirmEmail;

  const emailMismatch = hasConfirmEmail && !emailMatched;

  const emailInvalid = hasNewEmail && !isValidEmail;

  // VALIDATE FORM
  const validateForm = () => {
    if (!currentEmail) {
      showToast("error", "Không tìm thấy email tài khoản");
      return false;
    }

    if (!normalizedNewEmail) {
      showToast("error", "Vui lòng nhập địa chỉ email mới");
      return false;
    }

    if (!isValidEmail) {
      showToast("error", "Địa chỉ email mới không hợp lệ");
      return false;
    }

    if (!normalizedConfirmEmail) {
      showToast("error", "Vui lòng xác nhận địa chỉ email mới");
      return false;
    }

    if (!emailMatched) {
      showToast("error", "Email xác nhận không khớp");
      return false;
    }

    if (sameEmail) {
      showToast("error", "Email mới phải khác email hiện tại");
      return false;
    }

    return true;
  };

  // GỬI YÊU CẦU ĐỔI EMAIL
  const handleSubmit = async () => {
    if (loading || submittingRef.current) return;

    Keyboard.dismiss();

    if (!validateForm()) return;

    submittingRef.current = true;
    setLoading(true);

    try {
      // apiPut trả về trực tiếp response body
      const response = await apiPut("/email", {
        old_email: currentEmail,
        new_email: normalizedNewEmail,
      });

      // KIỂM TRA LỖI NGHIỆP VỤ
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

      showToast("success", "Mã OTP đã được gửi về email");

      navigation.navigate("OtpScreen", {
        email: currentEmail,
        type: "UPDATE_EMAIL",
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
          <Text style={styles.headerTitle}>Đổi địa chỉ email</Text>

          <Text style={styles.headerSubtitle}>
            Cập nhật thông tin tài khoản
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons name="mail-outline" size={23} color={COLORS.primary} />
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
                  name="mail-open-outline"
                  size={34}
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

            <Text style={styles.introTitle}>Thay đổi email của bạn</Text>

            <Text style={styles.introDescription}>
              Cập nhật địa chỉ email để tiếp tục nhận thông báo và bảo mật tài
              khoản KingTech.
            </Text>
          </View>

          <Text style={styles.sectionLabel}>EMAIL HIỆN TẠI</Text>

          <View style={styles.accountCard}>
            <View style={styles.accountIcon}>
              <Ionicons name="mail" size={21} color={COLORS.subText} />
            </View>

            <View style={styles.accountInfo}>
              <Text style={styles.accountLabel}>
                Địa chỉ email đang sử dụng
              </Text>

              <Text style={styles.accountEmail} numberOfLines={2}>
                {currentEmail || "Chưa có thông tin email"}
              </Text>
            </View>

            <View style={styles.accountLock}>
              <Ionicons name="lock-closed" size={15} color={COLORS.green} />
            </View>
          </View>

          <Text style={styles.sectionLabel}>THÔNG TIN EMAIL MỚI</Text>

          <View style={styles.formCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Ionicons
                  name="create-outline"
                  size={21}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.sectionInfo}>
                <Text style={styles.sectionTitle}>Địa chỉ email mới</Text>

                <Text style={styles.sectionSubtitle}>
                  Nhập và xác nhận email của bạn
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <EmailInput
              label="Địa chỉ email mới"
              placeholder="example@gmail.com"
              value={newEmail}
              onChangeText={setNewEmail}
              editable={!loading}
              error={emailInvalid || sameEmail}
              valid={isValidEmail && !sameEmail}
              onSubmitEditing={() => confirmEmailRef.current?.focus()}
            />

            {emailInvalid && (
              <View style={styles.validationRow}>
                <Ionicons
                  name="alert-circle-outline"
                  size={15}
                  color={COLORS.red}
                />

                <Text style={styles.errorText}>
                  Địa chỉ email không đúng định dạng.
                </Text>
              </View>
            )}

            {sameEmail && (
              <View style={styles.validationRow}>
                <Ionicons
                  name="alert-circle-outline"
                  size={15}
                  color={COLORS.red}
                />

                <Text style={styles.errorText}>
                  Email mới phải khác email hiện tại.
                </Text>
              </View>
            )}

            <EmailInput
              label="Xác nhận email mới"
              placeholder="Nhập lại địa chỉ email mới"
              value={confirmEmail}
              onChangeText={setConfirmEmail}
              editable={!loading}
              icon="mail-unread-outline"
              inputRef={confirmEmailRef}
              error={emailMismatch}
              valid={emailMatched && isValidEmail && !sameEmail}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
            />

            {hasConfirmEmail && (
              <View
                style={[
                  styles.matchBox,
                  {
                    backgroundColor: emailMatched
                      ? COLORS.greenLight
                      : COLORS.redLight,
                  },
                ]}
              >
                <Ionicons
                  name={
                    emailMatched ? "checkmark-circle" : "alert-circle-outline"
                  }
                  size={17}
                  color={emailMatched ? COLORS.green : COLORS.red}
                />

                <Text
                  style={[
                    styles.matchText,
                    {
                      color: emailMatched ? COLORS.green : COLORS.red,
                    },
                  ]}
                >
                  {emailMatched
                    ? "Địa chỉ email xác nhận đã khớp"
                    : "Địa chỉ email xác nhận chưa khớp"}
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
                Mã OTP sẽ được gửi để xác minh yêu cầu thay đổi địa chỉ email
                trước khi cập nhật thông tin tài khoản.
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
              Thông tin tài khoản của bạn được bảo vệ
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
    paddingTop: 16,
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

  // SECTION LABEL
  sectionLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.subText,
    letterSpacing: 0.8,
    marginBottom: 10,
    marginLeft: 2,
  },

  // CURRENT EMAIL
  accountCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 12,
    marginBottom: 20,
  },

  accountIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: "#F1F5F9",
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
    lineHeight: 20,
  },

  accountLock: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: COLORS.greenLight,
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
    paddingHorizontal: 13,
    gap: 10,
  },

  inputFocused: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.primary,
  },

  inputValid: {
    borderColor: "#BBF7D0",
    backgroundColor: "#FCFFFD",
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

  clearButton: {
    width: 32,
    height: 40,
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

  // SECURITY CARD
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

  // SUBMIT BUTTON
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

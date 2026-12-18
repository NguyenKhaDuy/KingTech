import React, { useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

export const COLORS = {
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

  success: "#16A34A",
  successLight: "#F0FDF4",
  successBorder: "#BBF7D0",

  danger: "#EF4444",
  dangerLight: "#FEF2F2",
};

export function RecoveryStepper({ step }) {
  const steps = [
    { id: 1, label: "Email" },
    { id: 2, label: "Xác thực" },
    { id: 3, label: "Mật khẩu" },
  ];

  return (
    <View style={styles.stepper}>

      <View style={styles.stepLine} />

      <View
        style={[
          styles.stepLineActive,
          {
            width: `${((step - 1) / 2) * 66.66}%`,
          },
        ]}
      />

      {steps.map((item) => {
        const active = step === item.id;
        const completed = step > item.id;

        return (
          <View key={item.id} style={styles.stepItem}>
            <View
              style={[
                styles.stepCircle,
                (active || completed) && styles.stepCircleActive,
                active && styles.stepCircleCurrent,
              ]}
            >
              {completed ? (
                <Ionicons name="checkmark" size={21} color={COLORS.white} />
              ) : (
                <Text
                  style={[styles.stepNumber, active && styles.stepNumberActive]}
                >
                  {item.id}
                </Text>
              )}
            </View>

            <Text
              style={[
                styles.stepLabel,
                (active || completed) && styles.stepLabelActive,
              ]}
            >
              {item.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export function RecoveryLayout({
  step,
  icon,
  title,
  subtitle,
  onBack,
  children,
  showStepper = true,
  backDisabled = false,
}) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.primaryLight}
      />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          <View style={styles.hero}>
            <View style={styles.circleOne} />
            <View style={styles.circleTwo} />

            <View style={styles.headerRow}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={onBack}
                disabled={backDisabled}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="Quay lại"
              >
                <Ionicons name="arrow-back" size={23} color={COLORS.text} />
              </TouchableOpacity>

              <Text style={styles.brandName}>
                King
                <Text style={styles.brandAccent}>Tech</Text>
              </Text>

              <View style={styles.headerSpacer} />
            </View>

            <View style={styles.illustration}>
              <View style={styles.outerRing} />
              <View style={styles.innerRing} />

              <View style={styles.iconBackground} />

              <View style={styles.mainIcon}>
                <Ionicons name={icon} size={43} color={COLORS.primary} />
              </View>

              <View style={styles.floatingIcon}>
                <Ionicons
                  name="shield-checkmark"
                  size={20}
                  color={COLORS.white}
                />
              </View>

              <View style={styles.decorativeDot} />
            </View>

            <Text style={styles.heroLabel}>
              {showStepper ? "KHÔI PHỤC TÀI KHOẢN" : "XÁC MINH TÀI KHOẢN"}
            </Text>
          </View>

          <View style={styles.content}>
            <View style={styles.contentInner}>
              {showStepper && <RecoveryStepper step={step} />}

              <View style={styles.heading}>
                <Text style={styles.title}>{title}</Text>

                <Text style={styles.subtitle}>{subtitle}</Text>
              </View>

              {children}

              <View style={styles.footer}>
                <View style={styles.securityRow}>
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={17}
                    color={COLORS.placeholder}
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
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function RecoveryInput({
  label,
  icon,
  password = false,
  editable = true,
  ...inputProps
}) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={[
          styles.inputWrapper,
          focused && styles.inputFocused,
          !editable && styles.inputDisabled,
        ]}
      >
        <Ionicons
          name={icon}
          size={21}
          color={focused ? COLORS.primary : COLORS.placeholder}
        />

        <TextInput
          {...inputProps}
          style={styles.input}
          placeholderTextColor={COLORS.placeholder}
          autoCapitalize="none"
          autoCorrect={false}
          editable={editable}
          secureTextEntry={password && !visible}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel={label}
        />

        {password && (
          <TouchableOpacity
            style={styles.eyeButton}
            onPress={() => setVisible((previous) => !previous)}
            disabled={!editable}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          >
            <Ionicons
              name={visible ? "eye-off-outline" : "eye-outline"}
              size={22}
              color={COLORS.muted}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export function PrimaryButton({
  title,
  loading = false,
  loadingText = "Đang xử lý...",
  disabled = false,
  onPress,
  icon = "arrow-forward",
}) {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      style={[styles.primaryButton, isDisabled && styles.buttonDisabled]}
      disabled={isDisabled}
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityRole="button"
    >
      {loading ? (
        <View style={styles.buttonContent}>
          <ActivityIndicator size="small" color={COLORS.white} />

          <Text style={styles.buttonText}>{loadingText}</Text>
        </View>
      ) : (
        <View style={styles.buttonContent}>
          <Text style={styles.buttonText}>{title}</Text>

          <Ionicons name={icon} size={21} color={COLORS.white} />
        </View>
      )}
    </TouchableOpacity>
  );
}

export function InfoBox({ title, message, success = false }) {
  return (
    <View style={[styles.infoBox, success && styles.infoBoxSuccess]}>
      <View style={[styles.infoIcon, success && styles.infoIconSuccess]}>
        <Ionicons
          name={
            success ? "checkmark-circle-outline" : "information-circle-outline"
          }
          size={23}
          color={success ? COLORS.success : COLORS.primaryDark}
        />
      </View>

      <View style={styles.infoContent}>
        {title && (
          <Text style={[styles.infoTitle, success && styles.infoTitleSuccess]}>
            {title}
          </Text>
        )}

        <Text
          style={[styles.infoMessage, success && styles.infoMessageSuccess]}
        >
          {message}
        </Text>
      </View>
    </View>
  );
}

export function getErrorMessage(error, fallback) {
  const data = error.response?.data;

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  if (typeof data?.message === "string") {
    return data.message;
  }

  if (typeof data?.error === "string") {
    return data.error;
  }

  if (!error.response) {
    return "Không thể kết nối đến máy chủ";
  }

  return fallback;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.primaryLight,
  },

  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  scrollContent: {
    flexGrow: 1,
    backgroundColor: COLORS.white,
  },

  /* HERO */

  hero: {
    position: "relative",
    overflow: "hidden",
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 42,
    alignItems: "center",
  },

  circleOne: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "#FFEDD5",
    top: -145,
    right: -80,
  },

  circleTwo: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: "#FFEDD5",
    bottom: -120,
    left: -60,
  },

  headerRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    alignItems: "center",
    justifyContent: "center",
  },

  headerSpacer: {
    width: 44,
  },

  brandName: {
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -1,
    color: COLORS.text,
  },

  brandAccent: {
    color: COLORS.primary,
  },

  illustration: {
    width: 146,
    height: 146,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 15,
    marginBottom: 12,
  },

  outerRing: {
    position: "absolute",
    width: 146,
    height: 146,
    borderRadius: 73,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderStyle: "dashed",
  },

  innerRing: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#FFEDD5",
  },

  iconBackground: {
    position: "absolute",
    width: 88,
    height: 88,
    borderRadius: 27,
    backgroundColor: "#FED7AA",
    transform: [{ rotate: "12deg" }],
  },

  mainIcon: {
    width: 88,
    height: 88,
    borderRadius: 27,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    alignItems: "center",
    justifyContent: "center",

    shadowColor: COLORS.primaryDark,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },

  floatingIcon: {
    position: "absolute",
    right: 9,
    bottom: 12,
    width: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: COLORS.primaryLight,
  },

  decorativeDot: {
    position: "absolute",
    top: 19,
    left: 15,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#FDBA74",
  },

  heroLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
    color: COLORS.primaryDark,
  },

  /* CONTENT */

  content: {
    flexGrow: 1,
    marginTop: -22,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: COLORS.white,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
  },

  contentInner: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },

  /* STEPPER */

  stepper: {
    position: "relative",
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 30,
  },

  stepLine: {
    position: "absolute",
    top: 18,
    left: "16.66%",
    right: "16.66%",
    height: 2,
    backgroundColor: COLORS.border,
  },

  stepLineActive: {
    position: "absolute",
    top: 18,
    left: "16.66%",
    height: 2,
    backgroundColor: COLORS.primary,
  },

  stepItem: {
    flex: 1,
    alignItems: "center",
  },

  stepCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },

  stepCircleActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },

  stepCircleCurrent: {
    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },

  stepNumber: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.placeholder,
  },

  stepNumberActive: {
    color: COLORS.white,
  },

  stepLabel: {
    marginTop: 10,
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.placeholder,
  },

  stepLabelActive: {
    color: COLORS.primaryDark,
  },

  /* HEADING */

  heading: {
    marginBottom: 26,
  },

  title: {
    fontSize: 29,
    fontWeight: "800",
    letterSpacing: -0.9,
    color: COLORS.text,
  },

  subtitle: {
    marginTop: 9,
    fontSize: 14,
    lineHeight: 23,
    color: COLORS.muted,
  },

  /* INPUT */

  fieldGroup: {
    marginBottom: 20,
  },

  label: {
    marginBottom: 9,
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },

  inputWrapper: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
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
    padding: 5,
    marginLeft: 4,
  },

  /* BUTTON */

  primaryButton: {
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

  buttonDisabled: {
    opacity: 0.6,
    elevation: 0,
  },

  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  buttonText: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.white,
  },

  /* INFORMATION BOX */

  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    marginVertical: 18,
  },

  infoBoxSuccess: {
    borderColor: COLORS.successBorder,
    backgroundColor: COLORS.successLight,
  },

  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: "#FFEDD5",
    alignItems: "center",
    justifyContent: "center",
  },

  infoIconSuccess: {
    backgroundColor: "#DCFCE7",
  },

  infoContent: {
    flex: 1,
  },

  infoTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#9A3412",
    marginBottom: 4,
  },

  infoTitleSuccess: {
    color: "#15803D",
  },

  infoMessage: {
    fontSize: 12,
    lineHeight: 20,
    color: "#9A3412",
  },

  infoMessageSuccess: {
    color: "#15803D",
  },

  /* FOOTER */

  footer: {
    marginTop: 28,
    paddingTop: 22,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    alignItems: "center",
    gap: 9,
  },

  securityRow: {
    flexDirection: "row",
    alignItems: "center",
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

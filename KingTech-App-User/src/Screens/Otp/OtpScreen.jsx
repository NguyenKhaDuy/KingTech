import React, { useState, useEffect, useRef } from "react";

import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Keyboard,
} from "react-native";

import { useRoute, useNavigation } from "@react-navigation/native";

import { Ionicons } from "@expo/vector-icons";

import { apiPost } from "../../utils/api";
import { showToast } from "../../utils/showToast";

import {
  COLORS,
  RecoveryLayout,
  PrimaryButton,
  getErrorMessage,
} from "../Auth/RecoveryUI";

const OTP_LENGTH = 6;
const OTP_EXPIRE_SECONDS = 300;

export default function OtpScreen() {
  const route = useRoute();
  const navigation = useNavigation();

  const { email, type } = route.params ?? {};

  const isForgotPassword = type === "FORGOT_PASSWORD";

  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));

  const [timeLeft, setTimeLeft] = useState(OTP_EXPIRE_SECONDS);

  const [loading, setLoading] = useState(false);

  const [resending, setResending] = useState(false);

  const [focusedIndex, setFocusedIndex] = useState(null);

  const inputs = useRef([]);

  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setTimeout(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);

    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds,
    ).padStart(2, "0")}`;
  };

  const handleChange = (text, index) => {
    const value = text.replace(/\D/g, "");

    // Hỗ trợ dán nhiều chữ số OTP

    if (value.length > 1) {
      const digits = value.slice(0, OTP_LENGTH).split("");

      const newOtp = [...otp];

      digits.forEach((digit, offset) => {
        if (index + offset < OTP_LENGTH) {
          newOtp[index + offset] = digit;
        }
      });

      setOtp(newOtp);

      const nextIndex = Math.min(index + digits.length, OTP_LENGTH - 1);

      inputs.current[nextIndex]?.focus();

      return;
    }

    const newOtp = [...otp];

    newOtp[index] = value;

    setOtp(newOtp);

    if (value && index < OTP_LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (event, index) => {
    if (event.nativeEvent.key === "Backspace" && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    if (loading || resending) return;

    const otpValue = otp.join("");

    if (!email || !type) {
      showToast("error", "Thiếu thông tin xác thực OTP");
      return;
    }

    if (!/^\d{6}$/.test(otpValue)) {
      showToast("error", "OTP phải gồm đúng 6 chữ số");
      return;
    }

    if (timeLeft <= 0) {
      showToast("error", "OTP đã hết hạn, vui lòng gửi lại");
      return;
    }

    try {
      setLoading(true);

      Keyboard.dismiss();

      await apiPost(
        "/verify-otp/",
        {
          email,
          otp: otpValue,
          type,
        },
        {
          withCredentials: true,
        },
      );

      showToast("success", "Xác thực OTP thành công");

      if (type === "FORGOT_PASSWORD") {
        // Quên mật khẩu:
        // Chuyển sang màn hình nhập mật khẩu mới
        navigation.replace("ResetPassword", {
          email,
        });
      } else {
        // Đăng ký tài khoản:
        // Giữ nguyên hành vi cũ

        navigation.replace("Login");
      }
    } catch (error) {
      const message = getErrorMessage(error, "OTP không đúng hoặc đã hết hạn");

      showToast("error", message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timeLeft > 0 || loading || resending) {
      return;
    }

    if (!email || !type) {
      showToast("error", "Thiếu thông tin để gửi lại OTP");
      return;
    }

    try {
      setResending(true);

      const response = await apiPost(
        "/resend-otp/",
        {
          email,
          type,
        },
        {
          withCredentials: true,
        },
      );

      // Reset OTP

      setOtp(Array(OTP_LENGTH).fill(""));

      // Reset thời gian

      setTimeLeft(OTP_EXPIRE_SECONDS);

      // Focus ô OTP đầu tiên

      inputs.current[0]?.focus();

      const message =
        typeof response === "string"
          ? response
          : response?.message || "OTP đã được gửi lại";

      showToast("success", message);
    } catch (error) {
      const message = getErrorMessage(error, "Không thể gửi lại OTP");

      showToast("error", message);
    } finally {
      setResending(false);
    }
  };

  const isBusy = loading || resending;

  const isExpired = timeLeft <= 0;

  const progress = (timeLeft / OTP_EXPIRE_SECONDS) * 100;

  return (
    <RecoveryLayout
      step={2}
      showStepper={isForgotPassword}
      icon="shield-checkmark-outline"
      title="Xác thực OTP"
      subtitle="Nhập mã xác thực gồm 6 chữ số được gửi đến địa chỉ email của bạn."
      onBack={() => navigation.goBack()}
      backDisabled={isBusy}
    >

      <View style={styles.emailBox}>
        <View style={styles.emailIcon}>
          <Ionicons name="mail-outline" size={23} color={COLORS.primary} />
        </View>

        <View style={styles.emailContent}>
          <Text style={styles.emailLabel}>Mã OTP được gửi đến</Text>

          <Text style={styles.emailValue}>{email || "Chưa có email"}</Text>
        </View>
      </View>

      <View style={styles.otpLabelRow}>
        <Text style={styles.label}>Mã xác thực</Text>

        <Text style={styles.otpHint}>6 chữ số</Text>
      </View>

      <View style={styles.otpRow}>
        {otp.map((digit, index) => (
          <TextInput
            key={index}
            ref={(ref) => {
              inputs.current[index] = ref;
            }}
            style={[
              styles.otpBox,
              digit && styles.otpBoxFilled,
              focusedIndex === index && styles.otpBoxFocused,
              isBusy && styles.otpBoxDisabled,
            ]}
            keyboardType="number-pad"
            maxLength={OTP_LENGTH}
            value={digit}
            placeholder="–"
            placeholderTextColor="#CBD5E1"
            onChangeText={(text) => handleChange(text, index)}
            onKeyPress={(event) => handleKeyPress(event, index)}
            onFocus={() => setFocusedIndex(index)}
            onBlur={() => setFocusedIndex(null)}
            selectTextOnFocus
            editable={!isBusy}
            accessibilityLabel={`Chữ số OTP thứ ${index + 1}`}
          />
        ))}
      </View>

      <View style={[styles.timerBox, isExpired && styles.timerBoxExpired]}>
        <View style={styles.timerRow}>
          <View style={styles.timerLeft}>
            <Ionicons
              name={isExpired ? "alert-circle-outline" : "time-outline"}
              size={21}
              color={isExpired ? COLORS.danger : COLORS.primary}
            />

            <Text
              style={[styles.timerLabel, isExpired && styles.timerLabelExpired]}
            >
              {isExpired ? "Mã OTP đã hết hạn" : "Thời gian còn lại"}
            </Text>
          </View>

          <Text
            style={[
              styles.timerValue,
              timeLeft <= 30 && styles.timerValueExpired,
            ]}
          >
            {formatTime(timeLeft)}
          </Text>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${progress}%`,
              },
              timeLeft <= 30 && styles.progressExpired,
            ]}
          />
        </View>
      </View>

      <PrimaryButton
        title="Xác nhận OTP"
        loading={loading}
        loadingText="Đang xác thực..."
        disabled={resending}
        onPress={handleVerify}
      />

      <View style={styles.resendContainer}>
        <Text style={styles.resendQuestion}>Bạn chưa nhận được mã OTP?</Text>

        <TouchableOpacity
          style={[
            styles.resendButton,
            (timeLeft > 0 || isBusy) && styles.resendButtonDisabled,
          ]}
          disabled={timeLeft > 0 || isBusy}
          onPress={handleResend}
          activeOpacity={0.75}
        >
          {resending ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Ionicons
              name="refresh-outline"
              size={18}
              color={
                timeLeft > 0 || isBusy ? COLORS.placeholder : COLORS.primaryDark
              }
            />
          )}

          <Text
            style={[
              styles.resendText,
              (timeLeft > 0 || isBusy) && styles.resendTextDisabled,
            ]}
          >
            {resending ? "Đang gửi lại..." : "Gửi lại mã OTP"}
          </Text>
        </TouchableOpacity>

        {timeLeft > 0 && (
          <Text style={styles.resendHint}>
            Có thể gửi lại sau {formatTime(timeLeft)}
          </Text>
        )}
      </View>
    </RecoveryLayout>
  );
}

const styles = StyleSheet.create({
  emailBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderRadius: 16,
    backgroundColor: COLORS.primaryLight,
    marginBottom: 24,
  },

  emailIcon: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },

  emailContent: {
    flex: 1,
  },

  emailLabel: {
    fontSize: 12,
    color: COLORS.muted,
    marginBottom: 5,
  },

  emailValue: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
  },

  otpLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },

  otpHint: {
    fontSize: 12,
    color: COLORS.placeholder,
  },

  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 7,
    marginBottom: 18,
  },

  otpBox: {
    flex: 1,
    minWidth: 0,
    height: 58,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    backgroundColor: COLORS.background,
    textAlign: "center",
    fontSize: 23,
    fontWeight: "800",
    color: COLORS.text,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },

  otpBoxFilled: {
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.primaryLight,
    color: COLORS.primaryDark,
  },

  otpBoxFocused: {
    borderColor: COLORS.primary,
    borderWidth: 2,
    backgroundColor: COLORS.white,
  },

  otpBoxDisabled: {
    opacity: 0.65,
  },

  /* TIMER */

  timerBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    padding: 15,
    marginBottom: 24,
  },

  timerBoxExpired: {
    backgroundColor: COLORS.dangerLight,
    borderColor: "#FECACA",
  },

  timerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  timerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },

  timerLabel: {
    fontSize: 13,
    color: COLORS.muted,
    fontWeight: "500",
  },

  timerLabelExpired: {
    color: COLORS.danger,
  },

  timerValue: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.primaryDark,
    fontVariant: ["tabular-nums"],
  },

  timerValueExpired: {
    color: COLORS.danger,
  },

  progressTrack: {
    height: 6,
    borderRadius: 10,
    backgroundColor: COLORS.border,
    marginTop: 13,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 10,
  },

  progressExpired: {
    backgroundColor: COLORS.danger,
  },

  /* RESEND */

  resendContainer: {
    alignItems: "center",
    marginTop: 25,
  },

  resendQuestion: {
    fontSize: 13,
    color: COLORS.muted,
    marginBottom: 12,
  },

  resendButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
  },

  resendButtonDisabled: {
    backgroundColor: COLORS.background,
    borderColor: COLORS.border,
  },

  resendText: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.primaryDark,
  },

  resendTextDisabled: {
    color: COLORS.placeholder,
  },

  resendHint: {
    marginTop: 10,
    fontSize: 12,
    color: COLORS.placeholder,
  },
});

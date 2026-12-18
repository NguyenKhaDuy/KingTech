import React, { useState } from "react";

import { Text, StyleSheet, TouchableOpacity, Keyboard } from "react-native";

import { useNavigation, useRoute } from "@react-navigation/native";

import { Ionicons } from "@expo/vector-icons";

import { apiPost } from "../../utils/api";
import { showToast } from "../../utils/showToast";

import {
  COLORS,
  RecoveryLayout,
  RecoveryInput,
  PrimaryButton,
  InfoBox,
  getErrorMessage,
} from "./RecoveryUI";

export default function ForgotPasswordScreen() {
  const navigation = useNavigation();
  const route = useRoute();

  const [email, setEmail] = useState(route.params?.email ?? "");

  const [loading, setLoading] = useState(false);

  const handleSendOtp = async () => {
    if (loading) return;

    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      showToast("error", "Vui lòng nhập email");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      showToast("error", "Email không hợp lệ");
      return;
    }

    try {
      setLoading(true);

      Keyboard.dismiss();

      await apiPost(
        "/forgotpassword/send-otp/",
        {},
        {
          params: {
            email: normalizedEmail,
          },
          withCredentials: true,
        },
      );

      showToast("success", "Mã OTP đã gửi về email của bạn!");

      // Chuyển sang màn hình xác thực OTP
      navigation.navigate("OtpScreen", {
        email: normalizedEmail,
        type: "FORGOT_PASSWORD",
      });
    } catch (error) {
      showToast("error", getErrorMessage(error, "Không gửi được OTP"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <RecoveryLayout
      step={1}
      icon="mail-outline"
      title="Quên mật khẩu?"
      subtitle="Đừng lo lắng! Nhập địa chỉ email đã đăng ký để nhận mã xác thực và khôi phục tài khoản của bạn."
      onBack={() => navigation.goBack()}
      backDisabled={loading}
    >

      <RecoveryInput
        label="Địa chỉ email"
        icon="mail-outline"
        placeholder="Nhập địa chỉ email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        editable={!loading}
        returnKeyType="send"
        onSubmitEditing={handleSendOtp}
      />

      <Text style={styles.helperText}>
        Sử dụng địa chỉ email đã đăng ký tài khoản KingTech.
      </Text>

      <PrimaryButton
        title="Gửi mã OTP"
        loading={loading}
        loadingText="Đang gửi mã OTP..."
        onPress={handleSendOtp}
      />

      <InfoBox
        title="Kiểm tra hộp thư của bạn"
        message="Nếu không nhận được mã OTP, hãy kiểm tra thư mục Spam hoặc Thư rác trong email."
      />

      <TouchableOpacity
        style={styles.loginLink}
        disabled={loading}
        activeOpacity={0.7}
        onPress={() => navigation.goBack()}
      >
        <Ionicons
          name="arrow-back-outline"
          size={18}
          color={COLORS.primaryDark}
        />

        <Text style={styles.loginLinkText}>Quay lại đăng nhập</Text>
      </TouchableOpacity>
    </RecoveryLayout>
  );
}

const styles = StyleSheet.create({
  helperText: {
    marginTop: -9,
    marginBottom: 24,
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.muted,
  },

  loginLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
  },

  loginLinkText: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.primaryDark,
  },
});

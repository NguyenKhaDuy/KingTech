import React, { useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  Keyboard,
} from "react-native";

import {
  useNavigation,
  useRoute,
  CommonActions,
} from "@react-navigation/native";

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

export default function ResetPasswordScreen() {
  const navigation = useNavigation();
  const route = useRoute();

  const { email } = route.params ?? {};

  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [loading, setLoading] = useState(false);

  const handleResetPassword = async () => {
    if (loading) return;

    if (!email) {
      showToast(
        "error",
        "Không tìm thấy thông tin email",
      );

      navigation.replace("ForgotPassword");

      return;
    }

    if (!password) {
      showToast(
        "error",
        "Vui lòng nhập mật khẩu mới!",
      );
      return;
    }

    if (password !== confirmPassword) {
      showToast(
        "error",
        "Mật khẩu xác nhận không khớp!",
      );
      return;
    }

    if (!password.trim()) {
      showToast(
        "error",
        "Vui lòng nhập mật khẩu mới",
      );
      return;
    }

    try {
      setLoading(true);

      Keyboard.dismiss();

      const payload = {
        email,
        password,
      };

      await apiPost(
        "/forgotpassword/",
        payload,
        {
          withCredentials: true,
        },
      );

      showToast(
        "success",
        "Đổi mật khẩu thành công!",
      );

      setPassword("");
      setConfirmPassword("");

      // Xóa các màn hình khôi phục mật khẩu
      // khỏi navigation stack.

      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [
            {
              name: "Login",
            },
          ],
        }),
      );

    } catch (error) {
      showToast(
        "error",
        getErrorMessage(
          error,
          "Không đổi được mật khẩu",
        ),
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <RecoveryLayout
      step={3}
      icon="lock-closed-outline"
      title="Đặt lại mật khẩu"
      subtitle="Tạo mật khẩu mới cho tài khoản của bạn để tiếp tục sử dụng dịch vụ KingTech."
      onBack={() => navigation.goBack()}
      backDisabled={loading}
    >

      <View style={styles.successWrapper}>

        <InfoBox
          success
          title="Xác thực OTP thành công"
          message="Bạn có thể thiết lập mật khẩu mới cho tài khoản."
        />

      </View>

      <View style={styles.accountBox}>

        <Ionicons
          name="person-circle-outline"
          size={30}
          color={COLORS.primary}
        />

        <View style={styles.accountContent}>

          <Text style={styles.accountLabel}>
            Tài khoản đang khôi phục
          </Text>

          <Text style={styles.accountEmail}>
            {email || "Chưa có email"}
          </Text>

        </View>

      </View>

      <RecoveryInput
        label="Mật khẩu mới"
        icon="lock-closed-outline"
        placeholder="Nhập mật khẩu mới"
        value={password}
        onChangeText={setPassword}
        password
        autoComplete="new-password"
        editable={!loading}
      />

      <RecoveryInput
        label="Xác nhận mật khẩu"
        icon="lock-closed-outline"
        placeholder="Nhập lại mật khẩu mới"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        password
        autoComplete="new-password"
        editable={!loading}
        returnKeyType="done"
        onSubmitEditing={handleResetPassword}
      />

      {!!confirmPassword && (
        <View style={styles.matchContainer}>

          <Ionicons
            name={
              password === confirmPassword
                ? "checkmark-circle-outline"
                : "alert-circle-outline"
            }
            size={17}
            color={
              password === confirmPassword
                ? COLORS.success
                : COLORS.danger
            }
          />

          <Text
            style={[
              styles.matchText,
              {
                color:
                  password === confirmPassword
                    ? COLORS.success
                    : COLORS.danger,
              },
            ]}
          >
            {password === confirmPassword
              ? "Mật khẩu xác nhận trùng khớp"
              : "Mật khẩu xác nhận chưa trùng khớp"}
          </Text>

        </View>
      )}

      <View style={styles.buttonWrapper}>

        <PrimaryButton
          title="Đặt lại mật khẩu"
          loading={loading}
          loadingText="Đang cập nhật..."
          onPress={handleResetPassword}
        />

      </View>

      <View style={styles.securityNote}>

        <Ionicons
          name="information-circle-outline"
          size={18}
          color={COLORS.muted}
        />

        <Text style={styles.securityNoteText}>
          Nên sử dụng mật khẩu khó đoán và không
          chia sẻ mật khẩu với bất kỳ ai.
        </Text>

      </View>

    </RecoveryLayout>
  );
}

const styles = StyleSheet.create({
  successWrapper: {
    marginTop: -18,
  },

  accountBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    padding: 14,
    marginBottom: 24,
  },

  accountContent: {
    flex: 1,
  },

  accountLabel: {
    fontSize: 12,
    color: COLORS.muted,
    marginBottom: 5,
  },

  accountEmail: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
  },

  matchContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: -8,
    marginBottom: 18,
  },

  matchText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "500",
  },

  buttonWrapper: {
    marginTop: 6,
  },

  securityNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    marginTop: 20,
    paddingHorizontal: 3,
  },

  securityNoteText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 20,
    color: COLORS.muted,
  },
});
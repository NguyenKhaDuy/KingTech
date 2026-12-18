import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { showToast } from "../../utils/showToast";
import { apiPost } from "../../utils/api";

const OTP_LENGTH = 6;
const OTP_DURATION = 300;

const getErrorMessage = (error, fallback) => {
  const data = error?.response?.data;
  if (typeof data === "string" && data.trim()) return data.trim();
  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message.trim();
  }
  if (typeof data?.error === "string" && data.error.trim()) {
    return data.error.trim();
  }
  return error?.message || fallback;
};

export default function OtpScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { email = "", type = "REGISTER" } = route.params ?? {};

  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const [timeLeft, setTimeLeft] = useState(OTP_DURATION);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const inputs = useRef([]);
  const busyRef = useRef(false);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setTimeout(() => {
      setTimeLeft((previous) => Math.max(0, previous - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  const handleChange = (text, index) => {
    const digits = String(text).replace(/\D/g, "");
    if (!digits) {
      setOtp((previous) => {
        const next = [...previous];
        next[index] = "";
        return next;
      });
      return;
    }

    // Hỗ trợ dán nhiều chữ số OTP vào một ô.
    setOtp((previous) => {
      const next = [...previous];
      digits
        .slice(0, OTP_LENGTH - index)
        .split("")
        .forEach((digit, offset) => {
          next[index + offset] = digit;
        });
      return next;
    });
    const nextIndex = Math.min(index + digits.length, OTP_LENGTH - 1);
    if (index + digits.length < OTP_LENGTH) inputs.current[nextIndex]?.focus();
    else inputs.current[OTP_LENGTH - 1]?.blur();
  };

  const handleKeyPress = (event, index) => {
    if (event.nativeEvent.key === "Backspace" && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    if (busyRef.current) return;
    const otpValue = otp.join("");
    if (!/^\d{6}$/.test(otpValue)) {
      showToast("error", "OTP phải đủ 6 chữ số");
      return;
    }
    if (timeLeft <= 0) {
      showToast("error", "Mã OTP đã hết hạn. Vui lòng gửi lại mã.");
      return;
    }
    if (!email) {
      showToast("error", "Không tìm thấy email xác thực.");
      return;
    }

    busyRef.current = true;
    setLoading(true);
    try {
      const response = await apiPost("/verify-otp/", {
        email,
        otp: otpValue,
        type,
      });
      if (response?.success === false) {
        throw new Error(response?.message || "Xác thực OTP thất bại");
      }
      showToast("success", "Xác thực thành công");
      navigation.replace("Login");
    } catch (error) {
      showToast(
        "error",
        getErrorMessage(error, "OTP không đúng hoặc đã hết hạn"),
      );
    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (busyRef.current || timeLeft > 0) return;
    if (!email) {
      showToast("error", "Không tìm thấy email để gửi lại OTP.");
      return;
    }

    busyRef.current = true;
    setResending(true);
    try {
      // Giữ POST /resend-otp/ như backend hiện tại.
      // Nếu backend yêu cầu body, cần đối chiếu DTO để bổ sung trường phù hợp.
      const response = await apiPost("/resend-otp/");
      if (response?.success === false) {
        throw new Error(response?.message || "Gửi lại OTP thất bại");
      }
      setTimeLeft(OTP_DURATION);
      setOtp(Array(OTP_LENGTH).fill(""));
      inputs.current[0]?.focus();
      showToast("success", response?.message || "OTP đã được gửi lại");
    } catch (error) {
      showToast("error", getErrorMessage(error, "Không gửi lại được OTP"));
    } finally {
      busyRef.current = false;
      setResending(false);
    }
  };

  const formattedTime = `${Math.floor(timeLeft / 60)
    .toString()
    .padStart(2, "0")}:${(timeLeft % 60).toString().padStart(2, "0")}`;
  const isBusy = loading || resending;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Xác thực OTP</Text>
      <Text style={styles.desc}>OTP gửi đến: {email}</Text>

      <View style={styles.otpRow}>
        {otp.map((digit, index) => (
          <TextInput
            key={index}
            ref={(ref) => {
              inputs.current[index] = ref;
            }}
            style={[styles.otpBox, digit ? styles.otpBoxFilled : null]}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            maxLength={index === 0 ? OTP_LENGTH : 1}
            value={digit}
            onChangeText={(text) => handleChange(text, index)}
            onKeyPress={(event) => handleKeyPress(event, index)}
            editable={!isBusy}
            selectTextOnFocus
          />
        ))}
      </View>

      <Text style={styles.timer}>
        {timeLeft > 0
          ? `Mã còn hiệu lực: ${formattedTime}`
          : "Mã OTP đã hết hạn"}
      </Text>

      <TouchableOpacity
        disabled={timeLeft > 0 || isBusy}
        onPress={handleResend}
        style={styles.resendButton}
      >
        {resending ? (
          <ActivityIndicator color="#ff6600" />
        ) : (
          <Text
            style={[
              styles.resend,
              (timeLeft > 0 || isBusy) && styles.disabledText,
            ]}
          >
            {timeLeft > 0 ? "Chờ gửi lại OTP" : "Gửi lại OTP"}
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.btn, isBusy && styles.disabledButton]}
        onPress={handleVerify}
        disabled={isBusy}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.btnText}>Xác thực</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#ff6600",
  },
  desc: {
    marginBottom: 20,
    color: "#555",
    textAlign: "center",
  },
  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 20,
  },
  otpBox: {
    width: 45,
    height: 55,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    textAlign: "center",
    fontSize: 20,
    color: "#172033",
  },
  otpBoxFilled: { borderColor: "#ff6600" },
  timer: {
    fontSize: 16,
    marginBottom: 10,
    color: "#ff6600",
    fontWeight: "bold",
  },
  resendButton: { marginBottom: 20, minHeight: 25, justifyContent: "center" },
  resend: { fontWeight: "bold", color: "#ff6600" },
  disabledText: { opacity: 0.5 },
  btn: {
    backgroundColor: "#ff6600",
    padding: 15,
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
  },
  disabledButton: { opacity: 0.6 },
  btnText: { color: "#fff", fontWeight: "bold" },
});

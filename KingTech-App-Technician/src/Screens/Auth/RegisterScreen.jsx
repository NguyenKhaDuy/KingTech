import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
  StatusBar,
} from "react-native";

import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import DateTimePicker from "@react-native-community/datetimepicker";

import { apiPost } from "../../utils/api";
import { showToast } from "../../utils/showToast";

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

  error: "#DC2626",
  errorLight: "#FEF2F2",
  errorBorder: "#FECACA",
};

function FormInput({
  label,
  icon,
  value,
  onChangeText,
  placeholder,
  editable = true,
  isPassword = false,
  ...props
}) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>
        {label}
        <Text style={styles.required}> *</Text>
      </Text>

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
          {...props}
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.placeholder}
          editable={editable}
          secureTextEntry={isPassword && !visible}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel={label}
        />

        {isPassword && (
          <TouchableOpacity
            style={styles.eyeButton}
            disabled={!editable}
            onPress={() => setVisible((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            hitSlop={8}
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

function SectionHeader({ icon, title, subtitle }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionIcon}>
        <Ionicons name={icon} size={23} color={COLORS.primary} />
      </View>

      <View style={styles.sectionText}>
        <Text style={styles.sectionTitle}>{title}</Text>

        <Text style={styles.sectionSubtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

export default function RegisterScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const [form, setForm] = useState({
    full_name: "",
    address: "",
    phone_number: "",
    email: "",
    password: "",
    dob: "",
    gender: "",
  });

  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showDatePicker, setShowDatePicker] = useState(false);

  const [date, setDate] = useState(new Date());

  // XỬ LÝ THAY ĐỔI FORM

  const handleChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));

    if (error) {
      setError("");
    }
  };

  // XỬ LÝ NGÀY SINH

  const formatDate = (value) => {
    const year = value.getFullYear();

    const month = String(value.getMonth() + 1).padStart(2, "0");

    const day = String(value.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const onChangeDate = (event, selectedDate) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }

    if (event.type === "dismissed" || !selectedDate) {
      return;
    }

    setDate(selectedDate);

    handleChange("dob", formatDate(selectedDate));
  };

  // Chỉ định dạng ngày để hiển thị.
  // Dữ liệu gửi backend vẫn là yyyy-MM-dd.
  const displayDate = (value) => {
    if (!value) return "";

    return value.split("-").reverse().join("/");
  };

  // VALIDATE FORM - GIỮ NGUYÊN

  const validateForm = () => {
    if (!form.full_name.trim()) {
      return "Vui lòng nhập họ và tên";
    }

    if (!form.address.trim()) {
      return "Vui lòng nhập địa chỉ";
    }

    if (!form.phone_number.trim()) {
      return "Vui lòng nhập số điện thoại";
    }

    if (!form.email.trim()) {
      return "Vui lòng nhập email";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(form.email.trim())) {
      return "Email không đúng định dạng";
    }

    if (!form.password) {
      return "Vui lòng nhập mật khẩu";
    }

    if (!confirmPassword) {
      return "Vui lòng xác nhận mật khẩu";
    }

    if (form.password !== confirmPassword) {
      return "Mật khẩu xác nhận không khớp";
    }

    if (!form.dob) {
      return "Vui lòng chọn ngày sinh";
    }

    if (!form.gender) {
      return "Vui lòng chọn giới tính";
    }

    return null;
  };

  // ĐĂNG KÝ - GIỮ NGUYÊN LOGIC

  const handleRegister = async () => {
    if (loading) return;

    setError("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);

      showToast("error", validationError);

      return;
    }

    const payload = {
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      phone_number: form.phone_number.trim(),
      address: form.address.trim(),
      password: form.password,
      dob: form.dob,
      gender: form.gender,
    };

    try {
      setLoading(true);

      await apiPost("/register/", payload, {
        withCredentials: true,
      });

      showToast("success", "Đăng ký thành công, vui lòng xác thực OTP");

      navigation.navigate("OtpScreen", {
        email: payload.email,
        type: "REGISTER",
      });
    } catch (err) {

      const responseData = err.response?.data;

      let message = "Đăng ký thất bại";

      if (typeof responseData === "string") {
        message = responseData;
      } else if (typeof responseData?.message === "string") {
        message = responseData.message;
      } else if (typeof responseData?.error === "string") {
        message = responseData.error;
      } else if (!err.response) {
        message = "Không thể kết nối đến máy chủ";
      }

      setError(message);

      showToast("error", message);
    } finally {
      setLoading(false);
    }
  };

  // GIAO DIỆN

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.primaryLight}
      />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 16) + 28 },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={
            Platform.OS === "ios" ? "interactive" : "on-drag"
          }
          showsVerticalScrollIndicator={false}
          alwaysBounceVertical={false}
        >

          <View style={styles.brandSection}>
            <View style={styles.decorativeCircleOne} />
            <View style={styles.decorativeCircleTwo} />

            <TouchableOpacity
              style={styles.backButton}
              disabled={loading}
              onPress={() => navigation.navigate("Login")}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Quay lại đăng nhập"
            >
              <Ionicons
                name="arrow-back"
                size={23}
                color={COLORS.textSecondary}
              />
            </TouchableOpacity>

            <View style={styles.brandContent}>
              <View style={styles.logoContainer}>
                <Image
                  source={require("../../../assets/logo.png")}
                  style={styles.logo}
                />
              </View>

              <View>
                <Text style={styles.brandName}>
                  King
                  <Text style={styles.brandAccent}>Tech</Text>
                </Text>

                <Text style={styles.brandSubtitle}>HOME SERVICE PLATFORM</Text>
              </View>
            </View>
          </View>

          <View style={styles.formSection}>
            <View style={styles.formHeader}>
              <Text style={styles.title}>Tạo tài khoản</Text>

              <Text style={styles.subtitle}>
                Đăng ký để trải nghiệm dịch vụ sửa chữa tại nhà cùng KingTech.
              </Text>
            </View>

            <View style={styles.stepsContainer}>
              <View style={styles.stepItem}>
                <View style={[styles.stepCircle, styles.stepCircleActive]}>
                  <Text style={styles.stepNumberActive}>1</Text>
                </View>

                <Text style={styles.stepTextActive}>Thông tin</Text>
              </View>

              <View style={styles.stepLine} />

              <View style={styles.stepItem}>
                <View style={styles.stepCircle}>
                  <Text style={styles.stepNumber}>2</Text>
                </View>

                <Text style={styles.stepText}>Xác thực OTP</Text>
              </View>
            </View>

            {error ? (
              <View style={styles.errorContainer}>
                <Ionicons
                  name="alert-circle-outline"
                  size={22}
                  color={COLORS.error}
                />

                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <SectionHeader
              icon="person-outline"
              title="Thông tin cá nhân"
              subtitle="Thông tin cơ bản của bạn"
            />

            <FormInput
              label="Họ và tên"
              icon="person-outline"
              placeholder="Nhập họ và tên"
              value={form.full_name}
              onChangeText={(value) => handleChange("full_name", value)}
              autoCapitalize="words"
              autoComplete="name"
              editable={!loading}
            />

            <FormInput
              label="Số điện thoại"
              icon="call-outline"
              placeholder="Nhập số điện thoại"
              value={form.phone_number}
              onChangeText={(value) => handleChange("phone_number", value)}
              keyboardType="phone-pad"
              autoComplete="tel"
              editable={!loading}
            />

            <FormInput
              label="Địa chỉ email"
              icon="mail-outline"
              placeholder="Nhập địa chỉ email"
              value={form.email}
              onChangeText={(value) => handleChange("email", value)}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              editable={!loading}
            />

            <FormInput
              label="Địa chỉ"
              icon="location-outline"
              placeholder="Nhập địa chỉ của bạn"
              value={form.address}
              onChangeText={(value) => handleChange("address", value)}
              editable={!loading}
            />

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>
                Ngày sinh
                <Text style={styles.required}> *</Text>
              </Text>

              <TouchableOpacity
                style={[
                  styles.inputWrapper,
                  showDatePicker && styles.inputFocused,
                  loading && styles.inputDisabled,
                ]}
                onPress={() => setShowDatePicker(true)}
                disabled={loading}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Chọn ngày sinh"
              >
                <Ionicons
                  name="calendar-outline"
                  size={21}
                  color={showDatePicker ? COLORS.primary : COLORS.placeholder}
                />

                <Text
                  style={[styles.dateText, !form.dob && styles.datePlaceholder]}
                >
                  {displayDate(form.dob) || "Chọn ngày sinh"}
                </Text>

                <Ionicons
                  name="chevron-down"
                  size={18}
                  color={COLORS.placeholder}
                />
              </TouchableOpacity>

              {showDatePicker && (
                <View
                  style={
                    Platform.OS === "ios"
                      ? styles.datePickerContainer
                      : undefined
                  }
                >
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display="default"
                    onChange={onChangeDate}
                    maximumDate={new Date()}
                  />

                  {Platform.OS === "ios" && (
                    <TouchableOpacity
                      disabled={loading}
                      onPress={() => setShowDatePicker(false)}
                      style={styles.dateDoneButton}
                    >
                      <Text style={styles.dateDoneText}>Xong</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>
                Giới tính
                <Text style={styles.required}> *</Text>
              </Text>

              <View style={styles.genderRow}>
                {[
                  {
                    value: "Nam",
                    icon: "male-outline",
                  },
                  {
                    value: "Nữ",
                    icon: "female-outline",
                  },
                ].map((item) => {
                  const selected = form.gender === item.value;

                  return (
                    <TouchableOpacity
                      key={item.value}
                      style={[
                        styles.genderBtn,
                        selected && styles.genderActive,
                        loading && styles.inputDisabled,
                      ]}
                      onPress={() => handleChange("gender", item.value)}
                      disabled={loading}
                      activeOpacity={0.8}
                      accessibilityRole="radio"
                      accessibilityState={{
                        selected,
                        disabled: loading,
                      }}
                    >
                      <Ionicons
                        name={item.icon}
                        size={21}
                        color={selected ? COLORS.primary : COLORS.muted}
                      />

                      <Text
                        style={[
                          styles.genderText,
                          selected && styles.genderTextActive,
                        ]}
                      >
                        {item.value}
                      </Text>

                      <Ionicons
                        name={selected ? "checkmark-circle" : "ellipse-outline"}
                        size={19}
                        color={selected ? COLORS.primary : COLORS.placeholder}
                      />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.sectionDivider} />

            <SectionHeader
              icon="shield-checkmark-outline"
              title="Bảo mật tài khoản"
              subtitle="Thiết lập mật khẩu đăng nhập"
            />

            <FormInput
              label="Mật khẩu"
              icon="lock-closed-outline"
              placeholder="Nhập mật khẩu"
              value={form.password}
              onChangeText={(value) => handleChange("password", value)}
              isPassword
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              editable={!loading}
            />

            <FormInput
              label="Xác nhận mật khẩu"
              icon="lock-closed-outline"
              placeholder="Nhập lại mật khẩu"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              isPassword
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              editable={!loading}
            />

            <View style={styles.noticeContainer}>
              <View style={styles.noticeIcon}>
                <Ionicons
                  name="information-circle-outline"
                  size={23}
                  color={COLORS.primaryDark}
                />
              </View>

              <View style={styles.noticeContent}>
                <Text style={styles.noticeTitle}>Xác thực tài khoản</Text>

                <Text style={styles.noticeText}>
                  Mã OTP sẽ được gửi đến địa chỉ email của bạn để hoàn tất quá
                  trình đăng ký.
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.registerBtn, loading && styles.disabledBtn]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
              accessibilityRole="button"
            >
              {loading ? (
                <View style={styles.buttonContent}>
                  <ActivityIndicator size="small" color={COLORS.white} />

                  <Text style={styles.registerText}>Đang đăng ký...</Text>
                </View>
              ) : (
                <View style={styles.buttonContent}>
                  <Text style={styles.registerText}>Tạo tài khoản</Text>

                  <Ionicons
                    name="arrow-forward"
                    size={21}
                    color={COLORS.white}
                  />
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.loginContainer}>
              <Text style={styles.footer}>
                Đã có tài khoản?{" "}
                <Text
                  style={[styles.link, loading && styles.disabledBtn]}
                  onPress={() => {
                    if (!loading) {
                      navigation.navigate("Login");
                    }
                  }}
                >
                  Đăng nhập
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

  scrollView: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  scrollContent: {
    flexGrow: 1,
    backgroundColor: COLORS.white,
  },

  // BRAND HEADER

  brandSection: {
    position: "relative",
    overflow: "hidden",
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },

  decorativeCircleOne: {
    position: "absolute",
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: "#FFEDD5",
    top: -135,
    right: -75,
  },

  decorativeCircleTwo: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "#FFEDD5",
    bottom: -100,
    left: -40,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },

  brandContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 15,
  },

  logoContainer: {
    width: 70,
    height: 70,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    alignItems: "center",
    justifyContent: "center",

    shadowColor: COLORS.primaryDark,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },

  logo: {
    width: 48,
    height: 48,
    resizeMode: "contain",
  },

  brandName: {
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -1,
    color: COLORS.text,
  },

  brandAccent: {
    color: COLORS.primary,
  },

  brandSubtitle: {
    marginTop: 5,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.4,
    color: COLORS.primaryDark,
  },

  // FORM CONTAINER

  formSection: {
    flexGrow: 1,
    marginTop: -18,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: COLORS.white,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
  },

  formHeader: {
    marginBottom: 24,
  },

  title: {
    fontSize: 28,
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

  // REGISTER STEPS

  stepsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingBottom: 23,
    marginBottom: 25,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  stepItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  stepCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  stepCircleActive: {
    backgroundColor: COLORS.primary,
  },

  stepNumber: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.muted,
  },

  stepNumberActive: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.white,
  },

  stepText: {
    fontSize: 12,
    fontWeight: "500",
    color: COLORS.muted,
  },

  stepTextActive: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.primaryDark,
  },

  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: COLORS.border,
  },

  // SECTION HEADER

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 22,
  },

  sectionIcon: {
    width: 47,
    height: 47,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  sectionText: {
    flex: 1,
    minWidth: 0,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.text,
  },

  sectionSubtitle: {
    marginTop: 4,
    fontSize: 12,
    color: COLORS.muted,
  },

  sectionDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginTop: 7,
    marginBottom: 25,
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

  required: {
    color: COLORS.primary,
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

  // DATE PICKER

  dateText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    color: COLORS.text,
  },

  datePlaceholder: {
    color: COLORS.placeholder,
  },

  datePickerContainer: {
    marginTop: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    backgroundColor: COLORS.background,
  },

  dateDoneButton: {
    alignSelf: "flex-end",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    marginTop: 10,
  },

  dateDoneText: {
    color: COLORS.primaryDark,
    fontSize: 14,
    fontWeight: "700",
  },

  // GENDER

  genderRow: {
    flexDirection: "row",
    gap: 12,
  },

  genderBtn: {
    flex: 1,
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },

  genderActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },

  genderText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.muted,
  },

  genderTextActive: {
    color: COLORS.primaryDark,
    fontWeight: "700",
  },

  // ERROR

  errorContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    marginBottom: 23,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.errorBorder,
    backgroundColor: COLORS.errorLight,
  },

  errorText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 21,
    fontWeight: "500",
    color: COLORS.error,
  },

  // OTP NOTICE

  noticeContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.primaryLight,
    marginTop: 3,
    marginBottom: 22,
  },

  noticeIcon: {
    paddingTop: 1,
  },

  noticeContent: {
    flex: 1,
    minWidth: 0,
  },

  noticeTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#9A3412",
    marginBottom: 5,
  },

  noticeText: {
    fontSize: 12,
    lineHeight: 20,
    color: "#9A3412",
  },

  // REGISTER BUTTON

  registerBtn: {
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

  registerText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "700",
  },

  disabledBtn: {
    opacity: 0.6,
  },

  // LOGIN LINK

  loginContainer: {
    alignItems: "center",
    marginTop: 25,
    marginBottom: 28,
  },

  footer: {
    textAlign: "center",
    fontSize: 14,
    lineHeight: 23,
    color: COLORS.muted,
  },

  link: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.primaryDark,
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

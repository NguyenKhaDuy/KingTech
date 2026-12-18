import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  ScrollView,
  StatusBar,
  Keyboard,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiPut, getUser, getToken } from "../../../utils/api";
import { showToast } from "../../../utils/showToast";

import ProfileHeader from "../../../Components/Technician/EditProfile/ProfileHeader";
import RoleBadge from "../../../Components/Technician/EditProfile/RoleBadge";
import PersonalInfoSection from "../../../Components/Technician/EditProfile/PersonalInfoSection";
import TechnicianInfoSection from "../../../Components/Technician/EditProfile/TechnicianInfoSection";
import AccountInfoSection from "../../../Components/Technician/EditProfile/AccountInfoSection";
import SaveProfileButton from "../../../Components/Technician/EditProfile/SaveProfileButton";
import ProfileLoading from "../../../Components/Technician/EditProfile/ProfileLoading";
import styles from "../../../Components/Technician/EditProfile/profileStyles";

import {
  CUSTOMER_PROFILE_API,
  TECHNICIAN_PROFILE_API,
  getUserRole,
  formatDOB,
  parseDOB,
  formatDateTime,
} from "../../../Components/Technician/EditProfile/profileUtils";

const toApiEndpoint = (url) => {
  if (typeof url !== "string" || !url.trim()) {
    throw new Error("Chưa cấu hình API cập nhật hồ sơ");
  }
  const value = url.trim();
  const path = /^https?:\/\//i.test(value)
    ? value.replace(/^https?:\/\/[^/]+/i, "")
    : value;
  const endpoint = path.replace(/^\/api(?=\/|$)/i, "");
  return endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
};

const getErrorMessage = (error) => {
  const data = error?.response?.data;
  if (typeof data === "string" && data.trim()) return data.trim();
  return (
    data?.message ||
    data?.error ||
    error?.message ||
    "Cập nhật thông tin thất bại"
  );
};

export default function EditProfileScreen({ navigation, route }) {
  const [profileData, setProfileData] = useState(
    () => route?.params?.profile || {},
  );
  const [role, setRole] = useState("CUSTOMER");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("Nam");
  const [address, setAddress] = useState("");
  const [workingArea, setWorkingArea] = useState("");
  const [experienceYear, setExperienceYear] = useState("");
  const [createdAt, setCreatedAt] = useState("Chưa có thông tin");
  const [updatedAt, setUpdatedAt] = useState("Chưa có thông tin");
  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const isTechnician = role === "TECHNICIAN";

  const fillProfileData = useCallback((data = {}, user = {}) => {
    setName(data.full_name ?? user.full_name ?? user.name ?? "");
    setPhone(data.phone_number ?? user.phone_number ?? user.phone ?? "");
    setDob(formatDOB(data.dob ?? user.dob));
    setGender(data.gender ?? user.gender ?? "Nam");
    setAddress(data.address ?? user.address ?? "");

    if (getUserRole(user) === "TECHNICIAN") {
      setWorkingArea(data.working_area ?? user.working_area ?? "");
      const years = data.experience_year ?? user.experience_year;
      setExperienceYear(years == null ? "" : String(years));
    } else {
      setWorkingArea("");
      setExperienceYear("");
    }

    setCreatedAt(formatDateTime(data.created_at ?? user.created_at));
    setUpdatedAt(formatDateTime(data.updated_at ?? user.updated_at));
  }, []);

  const loadProfile = useCallback(async () => {
    setLoadingProfile(true);
    try {
      const user = await getUser();
      if (!user) throw new Error("Không tìm thấy thông tin tài khoản");
      const currentProfile = route?.params?.profile || profileData || {};
      setRole(getUserRole(user));
      fillProfileData(currentProfile, user);
    } catch (error) {
      showToast("error", error?.message || "Không thể tải thông tin hồ sơ");
    } finally {
      setLoadingProfile(false);
    }
  }, [fillProfileData, route?.params?.profile, profileData]);

  useEffect(() => {
    loadProfile();
    // Chỉ nạp hồ sơ khi màn hình được mở; không nạp lại khi người dùng nhập form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validateForm = () => {
    if (!name.trim()) {
      showToast("error", "Vui lòng nhập họ tên");
      return false;
    }
    if (!/^[0-9]{9,11}$/.test(phone.trim())) {
      showToast("error", "Số điện thoại không hợp lệ");
      return false;
    }
    if (dob.trim() && !parseDOB(dob)) {
      showToast("error", "Ngày sinh không hợp lệ. Định dạng dd/MM/yyyy");
      return false;
    }
    if (!["Nam", "Nữ"].includes(gender)) {
      showToast("error", "Vui lòng chọn giới tính");
      return false;
    }
    if (isTechnician && experienceYear.trim()) {
      const years = Number(experienceYear);
      if (!Number.isInteger(years) || years < 0 || years > 60) {
        showToast("error", "Số năm kinh nghiệm phải từ 0 đến 60");
        return false;
      }
    }
    return true;
  };

  const handleSave = async () => {
    Keyboard.dismiss();
    if (loading || !validateForm()) return;
    setLoading(true);

    try {
      const [token, user] = await Promise.all([getToken(), getUser()]);
      if (!token || !user) throw new Error("Phiên đăng nhập không hợp lệ");

      const currentRole = getUserRole(user);
      const technician = currentRole === "TECHNICIAN";
      const id_user =
        profileData.id_user ?? user.id_user ?? user.idUser ?? user.id;
      if (!id_user) throw new Error("Không tìm thấy ID tài khoản");

      const payload = {
        id_user,
        full_name: name.trim(),
        phone_number: phone.trim(),
        address: address.trim(),
        gender,
        dob: dob.trim() ? parseDOB(dob) : null,
      };

      if (technician) {
        payload.working_area = workingArea.trim();
        payload.experience_year = experienceYear.trim()
          ? Number(experienceYear)
          : null;
      }

      const endpoint = toApiEndpoint(
        technician ? TECHNICIAN_PROFILE_API : CUSTOMER_PROFILE_API,
      );
      const result = await apiPut(endpoint, payload);
      if (result?.success === false) {
        throw new Error(result?.message || "Cập nhật thông tin thất bại");
      }

      const updatedUser = { ...user, ...payload };
      await AsyncStorage.setItem("user", JSON.stringify(updatedUser));

      const nextProfile = { ...profileData, ...payload };
      setProfileData(nextProfile);
      setRole(currentRole);
      fillProfileData(nextProfile, updatedUser);
      showToast("success", "Cập nhật thông tin thành công");
    } catch (error) {
      showToast("error", getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  if (loadingProfile) return <ProfileLoading />;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <StatusBar backgroundColor="#F8FAFC" barStyle="dark-content" />
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <View style={styles.container}>
            <ProfileHeader onBack={() => navigation.goBack()} />
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              contentContainerStyle={styles.scrollContent}
            >
              <RoleBadge isTechnician={isTechnician} />

              <PersonalInfoSection
                name={name}
                setName={setName}
                phone={phone}
                setPhone={setPhone}
                dob={dob}
                setDob={setDob}
                gender={gender}
                setGender={setGender}
                address={address}
                setAddress={setAddress}
              />

              {isTechnician && (
                <View style={styles.sectionOuter}>
                  <TechnicianInfoSection
                    workingArea={workingArea}
                    setWorkingArea={setWorkingArea}
                    experienceYear={experienceYear}
                    setExperienceYear={setExperienceYear}
                  />
                </View>
              )}

              <View style={styles.sectionOuter}>
                <AccountInfoSection
                  createdAt={createdAt}
                  updatedAt={updatedAt}
                />
              </View>

              <SaveProfileButton loading={loading} onPress={handleSave} />
            </ScrollView>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

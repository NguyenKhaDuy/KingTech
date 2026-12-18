import React, {
  useEffect,
  useState,
  useCallback,
} from "react";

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

import {
  apiPut,
  getUser,
  getUserId,
} from "../../../utils/api";

import { showToast } from "../../../utils/showToast";

import ProfileHeader from "../../../Components/User/EditProfile/ProfileHeader";
import RoleBadge from "../../../Components/User/EditProfile/RoleBadge";
import PersonalInfoSection from "../../../Components/User/EditProfile/PersonalInfoSection";
import TechnicianInfoSection from "../../../Components/User/EditProfile/TechnicianInfoSection";
import AccountInfoSection from "../../../Components/User/EditProfile/AccountInfoSection";
import SaveProfileButton from "../../../Components/User/EditProfile/SaveProfileButton";
import ProfileLoading from "../../../Components/User/EditProfile/ProfileLoading";

import styles from "../../../Components/User/EditProfile/profileStyles";

import {
  CUSTOMER_PROFILE_API,
  TECHNICIAN_PROFILE_API,
  getUserRole,
  formatDOB,
  parseDOB,
  formatDateTime,
} from "../../../Components/User/EditProfile/profileUtils";

const EMPTY_PROFILE = {};

// CHUYỂN URL SANG ENDPOINT API DÙNG CHUNG
const getApiEndpoint = (url) => {
  const endpoint = String(url ?? "")
    .replace(/^https?:\/\/[^/]+/i, "")
    .replace(/^\/api(?=\/|$)/, "");

  return endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;
};

// LẤY NỘI DUNG LỖI
const getErrorMessage = (error) => {
  const data = error?.response?.data;

  if (error?.response?.status === 401) {
    return "Phiên đăng nhập đã hết hạn";
  }

  if (error?.response?.status === 403) {
    return "Bạn không có quyền cập nhật thông tin";
  }

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  return (
    data?.message ||
    data?.error ||
    error?.message ||
    "Cập nhật thông tin thất bại"
  );
};

// MÀN HÌNH CẬP NHẬT HỒ SƠ
export default function EditProfileScreen({
  navigation,
  route,
}) {
  const profile =
    route?.params?.profile ?? EMPTY_PROFILE;

  const [role, setRole] = useState("CUSTOMER");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("Nam");
  const [address, setAddress] = useState("");

  const [workingArea, setWorkingArea] = useState("");
  const [experienceYear, setExperienceYear] =
    useState("");

  const [createdAt, setCreatedAt] = useState(
    "Chưa có thông tin"
  );

  const [updatedAt, setUpdatedAt] = useState(
    "Chưa có thông tin"
  );

  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] =
    useState(true);

  const isTechnician = role === "TECHNICIAN";

  // ĐỔ DỮ LIỆU VÀO FORM
  const fillProfileData = useCallback(
    (profileData, userData) => {
      const data = profileData || {};
      const user = userData || {};

      const currentRole = getUserRole(user);

      setRole(currentRole);

      setName(
        String(
          data.full_name ??
            user.full_name ??
            user.name ??
            ""
        )
      );

      setPhone(
        String(
          data.phone_number ??
            user.phone_number ??
            user.phone ??
            ""
        )
      );

      setDob(
        formatDOB(data.dob ?? user.dob) || ""
      );

      setGender(
        data.gender ?? user.gender ?? "Nam"
      );

      setAddress(
        String(
          data.address ?? user.address ?? ""
        )
      );

      if (currentRole === "TECHNICIAN") {
        setWorkingArea(
          String(
            data.working_area ??
              user.working_area ??
              ""
          )
        );

        setExperienceYear(
          String(
            data.experience_year ??
              user.experience_year ??
              ""
          )
        );
      } else {
        setWorkingArea("");
        setExperienceYear("");
      }

      setCreatedAt(
        formatDateTime(
          data.created_at ?? user.created_at
        ) || "Chưa có thông tin"
      );

      setUpdatedAt(
        formatDateTime(
          data.updated_at ?? user.updated_at
        ) || "Chưa có thông tin"
      );
    },
    []
  );

  // TẢI THÔNG TIN HỒ SƠ
  const loadProfile = useCallback(async () => {
    try {
      setLoadingProfile(true);

      // Lấy user bằng hàm API dùng chung
      const user = await getUser();

      if (!user) {
        showToast(
          "error",
          "Không tìm thấy thông tin tài khoản"
        );

        return;
      }

      fillProfileData(profile, user);
    } catch (error) {

      showToast(
        "error",
        "Không thể tải thông tin hồ sơ"
      );
    } finally {
      setLoadingProfile(false);
    }
  }, [profile, fillProfileData]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // KIỂM TRA DỮ LIỆU
  const validateForm = () => {
    if (!name.trim()) {
      showToast("error", "Vui lòng nhập họ tên");
      return false;
    }

    if (!phone.trim()) {
      showToast(
        "error",
        "Vui lòng nhập số điện thoại"
      );

      return false;
    }

    if (!/^[0-9]{9,11}$/.test(phone.trim())) {
      showToast(
        "error",
        "Số điện thoại không hợp lệ"
      );

      return false;
    }

    if (dob.trim() && !parseDOB(dob.trim())) {
      showToast(
        "error",
        "Ngày sinh không hợp lệ. Định dạng dd/MM/yyyy"
      );

      return false;
    }

    if (!["Nam", "Nữ"].includes(gender)) {
      showToast(
        "error",
        "Vui lòng chọn giới tính"
      );

      return false;
    }

    if (isTechnician && experienceYear.trim()) {
      const year = Number(experienceYear);

      if (
        !Number.isInteger(year) ||
        year < 0 ||
        year > 60
      ) {
        showToast(
          "error",
          "Số năm kinh nghiệm phải từ 0 đến 60"
        );

        return false;
      }
    }

    return true;
  };

  // CẬP NHẬT THÔNG TIN HỒ SƠ
  const handleSave = async () => {
    Keyboard.dismiss();

    if (loading || !validateForm()) return;

    setLoading(true);

    try {
      // Không kiểm tra access token thủ công.
      // apiPut sẽ tự động refresh nếu token hết hạn.
      const user = await getUser();

      if (!user) {
        throw new Error(
          "Phiên đăng nhập không hợp lệ"
        );
      }

      const currentRole = getUserRole(user);

      const technician =
        currentRole === "TECHNICIAN";

      const userId = await getUserId();

      const idUser =
        userId ??
        user.id_user ??
        user.idUser ??
        user.id ??
        profile.id_user;

      if (!idUser) {
        throw new Error(
          "Không tìm thấy ID tài khoản"
        );
      }

      // DỮ LIỆU GỬI LÊN BACKEND
      const payload = {
        id_user: String(idUser),
        full_name: name.trim(),
        phone_number: phone.trim(),
        address: address.trim(),
        gender: gender,
        dob: dob.trim()
          ? parseDOB(dob.trim())
          : null,
      };

      // Thông tin riêng của kỹ thuật viên
      if (technician) {
        payload.working_area =
          workingArea.trim();

        payload.experience_year =
          experienceYear.trim()
            ? Number(experienceYear)
            : null;
      }

      // XÁC ĐỊNH API THEO ROLE
      const apiUrl = technician
        ? TECHNICIAN_PROFILE_API
        : CUSTOMER_PROFILE_API;

      const endpoint = getApiEndpoint(apiUrl);

      // GỌI API DÙNG CHUNG
      const response = await apiPut(
        endpoint,
        payload
      );

      // Kiểm tra lỗi nghiệp vụ nếu Backend
      // trả lỗi trong body nhưng HTTP vẫn thành công.
      const responseStatus = String(
        response?.httpStatus ??
          response?.status ??
          ""
      ).toUpperCase();

      const numericStatus = Number(responseStatus);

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
        numericStatus >= 400
      ) {
        throw new Error(
          response?.message ||
            "Cập nhật thông tin thất bại"
        );
      }

      // LẤY USER MỚI NHẤT SAU KHI GỌI API
      // Nếu apiPut vừa refresh token thì user
      // trong AsyncStorage có thể đã được cập nhật.
      const latestUser = (await getUser()) || user;

      const serverProfile =
        response?.data &&
        typeof response.data === "object" &&
        !Array.isArray(response.data)
          ? response.data
          : {};

      const updatedProfile = {
        ...profile,
        ...payload,
        ...serverProfile,
      };

      const updatedUser = {
        ...latestUser,
        ...payload,
      };

      // Giữ nguyên token, role và các thông tin
      // đăng nhập khác trong AsyncStorage.
      await AsyncStorage.setItem(
        "user",
        JSON.stringify(updatedUser)
      );

      // Hiển thị thông tin vừa cập nhật.
      // Không gọi lại loadProfile với profile cũ.
      fillProfileData(
        updatedProfile,
        updatedUser
      );

      showToast(
        "success",
        "Cập nhật thông tin thành công"
      );
    } catch (error) {
      showToast(
        "error",
        getErrorMessage(error)
      );
    } finally {
      setLoading(false);
    }
  };

  // LOADING
  if (loadingProfile) {
    return <ProfileLoading />;
  }

  // GIAO DIỆN
  return (
    <>
      <StatusBar
        backgroundColor="#F5F7FA"
        barStyle="dark-content"
      />

      <SafeAreaView
        style={styles.safeArea}
        edges={["top", "left", "right", "bottom"]}
      >
        <KeyboardAvoidingView
          style={styles.keyboardContainer}
          behavior={
            Platform.OS === "ios"
              ? "padding"
              : undefined
          }
        >
          <TouchableWithoutFeedback
            onPress={Keyboard.dismiss}
          >
            <View style={styles.container}>
              <ProfileHeader onBack={() => navigation.goBack()} />
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                contentContainerStyle={
                  styles.scrollContent
                }
              >
                <RoleBadge
                  isTechnician={isTechnician}
                />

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
                  <View
                    style={{
                      paddingHorizontal: 16,
                    }}
                  >
                    <TechnicianInfoSection
                      workingArea={workingArea}
                      setWorkingArea={setWorkingArea}
                      experienceYear={experienceYear}
                      setExperienceYear={
                        setExperienceYear
                      }
                    />
                  </View>
                )}

                <View
                  style={{
                    paddingHorizontal: 16,
                  }}
                >
                  <AccountInfoSection
                    createdAt={createdAt}
                    updatedAt={updatedAt}
                  />
                </View>

                <SaveProfileButton
                  loading={loading}
                  onPress={handleSave}
                />
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}
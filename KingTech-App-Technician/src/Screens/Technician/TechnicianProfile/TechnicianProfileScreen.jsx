import React, { useState, useEffect, useCallback } from "react";

import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Modal,
  StatusBar,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";

import {
  apiGet,
  apiUpload,
  getToken,
  getUser,
  logout,
} from "../../../utils/api";

// import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";

import { showToast } from "../../../utils/showToast";
import { disconnectWebSocket } from "../../../utils/stompClient";

import avatar_default from "../../../../assets/avatar_default.jpg";

import TechnicianWalletCard from "./TechnicianWalletCard";

const COLORS = {
  primary: "#FF6600",
  primaryLight: "#FFF1E8",
  navy: "#172033",
  text: "#202B3C",
  secondary: "#64748B",
  muted: "#94A3B8",
  background: "#F5F7FB",
  white: "#FFFFFF",
  border: "#E9EEF5",
  red: "#E5484D",
  green: "#16A36A",
};

export default function TechnicianProfileScreen({ navigation }) {
  // const tabBarHeight = useBottomTabBarHeight();

  const [avatar, setAvatar] = useState(null);
  const [profile, setProfile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [wallet, setWallet] = useState(null);
  const [walletLoading, setWalletLoading] = useState(true);
  const [walletError, setWalletError] = useState("");

  const [logoutVisible, setLogoutVisible] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);

      const [token, user] = await Promise.all([getToken(), getUser()]);

      if (!token || !user) {
        throw new Error("Không tìm thấy thông tin đăng nhập");
      }

      const userId = user?.id_user ?? user?.idUser ?? user?.id;

      if (!userId) {
        throw new Error("Không tìm thấy ID tài khoản");
      }

      const res = await apiGet(
        `/technician/profile/id=${encodeURIComponent(String(userId))}`,
      );

      const profileData = res?.data;

      if (!profileData) {
        throw new Error("Không có dữ liệu hồ sơ");
      }

      setProfile(profileData);

      setAvatar(
        profileData.avatarBase64
          ? `data:image/jpeg;base64,${profileData.avatarBase64}`
          : null,
      );
    } catch (error) {

      showToast(
        "error",
        error?.response?.data?.message ||
          error?.message ||
          "Không thể tải thông tin tài khoản",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchWallet = useCallback(async () => {
    try {
      setWalletLoading(true);
      setWalletError("");

      const token = await getToken();

      if (!token) {
        throw new Error("Vui lòng đăng nhập để xem ví");
      }

      const res = await apiGet("/wallet/my-wallets");

      const data = res?.data ?? res;

      const wallets = Array.isArray(data)
        ? data
        : Array.isArray(data?.content)
          ? data.content
          : data && typeof data === "object"
            ? [data]
            : [];

      const selected = wallets.find(
        (item) => item && (item.walletId || item.idWallet || item.id),
      );

      if (!selected) {
        setWallet(null);
        setWalletError("Tài khoản chưa có ví KingTech Pay");
        return;
      }

      setWallet({
        walletId: selected.walletId ?? selected.idWallet ?? selected.id,

        balance: selected.balance ?? 0,

        hasPin: selected.hasPin ?? Boolean(selected.code),
      });
    } catch (error) {
      setWallet(null);

      const status = error?.response?.status;

      setWalletError(
        status === 401
          ? "Phiên đăng nhập đã hết hạn"
          : status === 403
            ? "Không có quyền truy cập ví"
            : error?.message || "Không tải được ví",
      );
    } finally {
      setWalletLoading(false);
    }
  }, []);

  const openWallet = () => {
    if (!wallet?.walletId) return;

    navigation.navigate("KingTechPay", {
      walletId: wallet.walletId,
    });
  };

  const openTransactions = () => {
    if (!wallet?.walletId) return;

    navigation.navigate("WalletTransactions", {
      walletId: wallet.walletId,
    });
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      fetchProfile();
      fetchWallet();
    });

    return unsubscribe;
  }, [navigation, fetchProfile, fetchWallet]);

  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (permission.status !== "granted") {
        showToast("error", "Bạn cần cấp quyền truy cập thư viện ảnh!");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      await uploadAvatar(result.assets[0]);
    } catch (error) {
      showToast("error", "Không thể chọn ảnh");
    }
  };

  const uploadAvatar = async (asset) => {
    try {
      setUploading(true);

      const [token, user] = await Promise.all([getToken(), getUser()]);

      if (!token || !user) {
        throw new Error("Phiên đăng nhập không hợp lệ");
      }

      const userId = user?.id_user ?? user?.idUser ?? user?.id;

      if (!userId) {
        throw new Error("Không tìm thấy ID tài khoản");
      }

      const formData = new FormData();

      formData.append("id_user", String(userId));

      formData.append("avatar", {
        uri: asset.uri,
        name: asset.fileName || "avatar.jpg",
        type: asset.mimeType || "image/jpeg",
      });

      await apiUpload("/technician/profile/avatar/", formData, "put");

      setAvatar(asset.uri);

      await fetchProfile();

      showToast("success", "Cập nhật ảnh đại diện thành công!");
    } catch (error) {

      showToast(
        "error",
        error?.response?.data?.message ||
          error?.message ||
          "Upload ảnh đại diện thất bại",
      );
    } finally {
      setUploading(false);
    }
  };

  const goToChangePassword = () => {
    if (!profile) {
      showToast("error", "Vui lòng chờ tải thông tin tài khoản!");
      return;
    }

    const email = profile.email || "";

    if (!email) {
      showToast(
        "error",
        "Tài khoản chưa có địa chỉ email. Vui lòng cập nhật email trước.",
      );
      return;
    }

    navigation.navigate("ChangePassword", {
      email,
      user: profile,
      profile,
      id_user: profile.id_user,
    });
  };

  const confirmLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      await logout();

      try {
        await disconnectWebSocket();
      } catch (error) {
        console.log("DISCONNECT WEBSOCKET ERROR:", error.message);
      }

      setLogoutVisible(false);

      showToast("success", "Đăng xuất thành công");

      navigation.reset({
        index: 0,
        routes: [{ name: "Login" }],
      });
    } catch (error) {
      setLogoutVisible(false);

      showToast("error", "Không thể đăng xuất. Vui lòng thử lại.");
    } finally {
      setLoggingOut(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar
          backgroundColor={COLORS.background}
          barStyle="dark-content"
        />

        <ActivityIndicator size="large" color={COLORS.primary} />

        <Text style={styles.loadingText}>Đang tải thông tin tài khoản...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.contentContainer
        ]}
      >

        <View style={styles.pageHeader}>
          <View>
            <Text style={styles.pageTitle}>Tài khoản</Text>

            <Text style={styles.pageSubtitle}>
              Quản lý thông tin cá nhân của bạn
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Ionicons name="person-outline" size={22} color={COLORS.primary} />
          </View>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.profileTop}>
            <TouchableOpacity
              style={styles.avatarWrapper}
              onPress={pickImage}
              activeOpacity={0.8}
              disabled={uploading}
            >
              <Image
                source={avatar ? { uri: avatar } : avatar_default}
                style={styles.avatar}
              />

              <View style={styles.cameraIcon}>
                {uploading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="camera" size={16} color="#FFFFFF" />
                )}
              </View>
            </TouchableOpacity>

            <View style={styles.profileInfo}>
              <Text style={styles.name} numberOfLines={2}>
                {profile?.full_name || "Chưa có tên"}
              </Text>

              <Text style={styles.email} numberOfLines={2}>
                {profile?.email || "Chưa có email"}
              </Text>

              <View style={styles.roleBadge}>
                <Ionicons
                  name="construct-outline"
                  size={14}
                  color={COLORS.primary}
                />

                <Text style={styles.roleText}>Kỹ thuật viên</Text>
              </View>
            </View>
          </View>

          <View style={styles.profileDivider} />

          <TouchableOpacity
            style={styles.editProfileButton}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate("EditProfile", {
                profile,
              })
            }
          >
            <Ionicons name="create-outline" size={17} color={COLORS.primary} />

            <Text style={styles.editProfileText}>
              Chỉnh sửa thông tin cá nhân
            </Text>

            <Ionicons name="chevron-forward" size={17} color={COLORS.muted} />
          </TouchableOpacity>
        </View>

        <TechnicianWalletCard
          wallet={wallet}
          loading={walletLoading}
          error={walletError}
          onOpen={openWallet}
          onHistory={openTransactions}
          onRetry={fetchWallet}
        />

        <View style={styles.menuContainer}>
          <SectionHeader
            title="Quản lý công việc"
            subtitle="Cấu hình hoạt động kỹ thuật viên"
          />

          <View style={styles.menuCard}>
            <MenuItem
              icon="build-outline"
              title="Quản lý kỹ năng"
              description="Cập nhật kỹ năng chuyên môn"
              onPress={() =>
                navigation.navigate("TechSkillManage", {
                  technicianId: profile?.id_user,
                })
              }
            />

            <MenuItem
              icon="briefcase-outline"
              title="Quản lý dịch vụ"
              description="Các dịch vụ bạn có thể thực hiện"
              onPress={() =>
                navigation.navigate("TechServiceManage", {
                  technicianId: profile?.id_user,
                })
              }
            />

            <MenuItem
              icon="location-outline"
              title="Quản lý vị trí"
              description="Khu vực nhận công việc"
              onPress={() =>
                navigation.navigate("TechLocationManage", {
                  technicianId: profile?.id_user,
                })
              }
            />

            <MenuItem
              icon="wallet-outline"
              title="Thanh toán công nợ"
              description="Theo dõi và thanh toán công nợ"
              onPress={() =>
                navigation.navigate("TechDebtPaymentManage", {
                  technicianId: profile?.id_user,
                })
              }
              last
            />
          </View>
        </View>

        <View style={styles.menuContainer}>
          <SectionHeader
            title="Bảo mật và thông tin"
            subtitle="Quản lý quyền truy cập tài khoản"
          />

          <View style={styles.menuCard}>
            <MenuItem
              icon="mail-outline"
              title="Quản lý Email"
              description={profile?.email || "Cập nhật địa chỉ email"}
              onPress={() =>
                navigation.navigate("ChangeEmail", {
                  email: profile?.email || "",
                  user: profile,
                  profile,
                  id_user: profile?.id_user,
                })
              }
            />

            <MenuItem
              icon="key-outline"
              title="Đổi mật khẩu"
              description="Thay đổi mật khẩu đăng nhập"
              onPress={goToChangePassword}
              last
            />
          </View>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={() => setLogoutVisible(true)}
          activeOpacity={0.8}
        >
          <View style={styles.logoutIcon}>
            <Ionicons name="log-out-outline" size={20} color={COLORS.red} />
          </View>

          <Text style={styles.logoutText}>Đăng xuất tài khoản</Text>

          <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
        </TouchableOpacity>

        <Text style={styles.versionText}>KINGTECH · TECHNICIAN</Text>
      </ScrollView>

      <Modal
        visible={logoutVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {
          if (!loggingOut) {
            setLogoutVisible(false);
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.logoutModal}>
            <View style={styles.logoutIconWrapper}>
              <Ionicons name="log-out-outline" size={30} color={COLORS.red} />
            </View>

            <Text style={styles.modalTitle}>Đăng xuất tài khoản?</Text>

            <Text style={styles.modalDescription}>
              Bạn có chắc chắn muốn đăng xuất khỏi tài khoản KINGTECH không?
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setLogoutVisible(false)}
                disabled={loggingOut}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmButton}
                onPress={confirmLogout}
                disabled={loggingOut}
                activeOpacity={0.8}
              >
                {loggingOut ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons
                      name="log-out-outline"
                      size={18}
                      color="#FFFFFF"
                    />

                    <Text style={styles.confirmButtonText}>Đăng xuất</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.modalFooter}>KINGTECH · TECHNICIAN</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function SectionHeader({ title, subtitle }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>

      <Text style={styles.sectionSubtitle}>{subtitle}</Text>
    </View>
  );
}

function MenuItem({ icon, title, description, onPress, last = false }) {
  return (
    <TouchableOpacity
      style={[styles.menuItem, !last && styles.menuItemBorder]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.menuIcon}>
        <Ionicons name={icon} size={21} color={COLORS.primary} />
      </View>

      <View style={styles.menuInfo}>
        <Text style={styles.menuText}>{title}</Text>

        <Text style={styles.menuDescription} numberOfLines={1}>
          {description}
        </Text>
      </View>

      <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  contentContainer: {
    paddingBottom: 30,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },

  loadingText: {
    marginTop: 12,
    color: COLORS.secondary,
    fontSize: 13,
  },

  // PAGE HEADER

  pageHeader: {
    paddingHorizontal: 18,
    paddingTop: 30,
    paddingBottom: 17,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  pageTitle: {
    fontSize: 23,
    fontWeight: "900",
    color: COLORS.navy,
  },

  pageSubtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 5,
  },

  headerIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },

  // PROFILE CARD

  profileCard: {
    marginHorizontal: 16,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 17,
    borderWidth: 1,
    borderColor: COLORS.border,

    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.035,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  profileTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },

  avatarWrapper: {
    position: "relative",
  },

  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 3,
    borderColor: COLORS.primaryLight,
    backgroundColor: COLORS.background,
  },

  cameraIcon: {
    position: "absolute",
    right: -2,
    bottom: -1,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: COLORS.white,
  },

  profileInfo: {
    flex: 1,
  },

  name: {
    fontSize: 17,
    fontWeight: "900",
    color: COLORS.navy,
  },

  email: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 5,
  },

  roleBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 9,
  },

  roleText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "800",
  },

  profileDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginTop: 16,
  },

  editProfileButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 14,
    gap: 9,
  },

  editProfileText: {
    flex: 1,
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
  },

  // MENU

  menuContainer: {
    marginTop: 23,
    paddingHorizontal: 16,
  },

  sectionHeader: {
    marginBottom: 11,
    paddingHorizontal: 2,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: COLORS.navy,
  },

  sectionSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 4,
  },

  menuCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  menuItem: {
    minHeight: 69,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
  },

  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  menuInfo: {
    flex: 1,
  },

  menuText: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
  },

  menuDescription: {
    fontSize: 10,
    color: COLORS.secondary,
    marginTop: 4,
  },

  // LOGOUT

  logoutButton: {
    marginHorizontal: 16,
    marginTop: 22,
    minHeight: 58,
    paddingHorizontal: 14,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: "#FCE5E5",
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  logoutIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: "#FFF0F0",
    justifyContent: "center",
    alignItems: "center",
  },

  logoutText: {
    flex: 1,
    color: COLORS.red,
    fontWeight: "800",
    fontSize: 13,
  },

  versionText: {
    textAlign: "center",
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 19,
    letterSpacing: 1,
  },

  // LOGOUT MODAL

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.55)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 25,
  },

  logoutModal: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: COLORS.white,
    borderRadius: 23,
    paddingHorizontal: 23,
    paddingTop: 25,
    paddingBottom: 19,
    alignItems: "center",

    elevation: 15,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: {
      width: 0,
      height: 7,
    },
  },

  logoutIconWrapper: {
    width: 67,
    height: 67,
    borderRadius: 34,
    backgroundColor: "#FFF0F0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 17,
  },

  modalTitle: {
    fontSize: 19,
    fontWeight: "900",
    color: COLORS.navy,
    textAlign: "center",
  },

  modalDescription: {
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.secondary,
    textAlign: "center",
    marginTop: 10,
  },

  modalButtons: {
    width: "100%",
    flexDirection: "row",
    gap: 11,
    marginTop: 24,
  },

  cancelButton: {
    flex: 1,
    height: 47,
    borderRadius: 13,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },

  cancelButtonText: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
  },

  confirmButton: {
    flex: 1.3,
    height: 47,
    borderRadius: 13,
    backgroundColor: COLORS.red,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },

  confirmButtonText: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.white,
  },

  modalFooter: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 19,
    letterSpacing: 1,
  },
});

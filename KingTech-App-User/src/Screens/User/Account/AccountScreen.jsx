import React, { useState, useCallback } from "react";

import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";

import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

import { disconnectWebSocket } from "../../../utils/stompClient";
import { showToast } from "../../../utils/showToast";

import {
  apiGet,
  apiUpload,
  getToken,
  getUserId,
  logout,
} from "../../../utils/api";

import avatar_default from "../../../../assets/avatar_default.jpg";

// COLORS
const COLORS = {
  primary: "#FF6600",
  primaryDark: "#E85B00",
  primaryLight: "#FFF1E8",
  primaryBorder: "#FFE0CC",

  background: "#F6F7FB",
  white: "#FFFFFF",

  text: "#172033",
  secondary: "#64748B",
  muted: "#94A3B8",
  border: "#E9EDF3",

  green: "#16A34A",
  greenLight: "#F0FDF4",

  blue: "#2563EB",
  blueLight: "#EFF6FF",

  purple: "#7C3AED",
  purpleLight: "#F5F3FF",

  red: "#EF4444",
  redLight: "#FEF2F2",
};

// FORMAT MONEY
const formatMoney = (value) => {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) {
    return "0 ₫";
  }

  return `${Math.round(amount).toLocaleString("vi-VN")} ₫`;
};

// GET AVATAR URI
const getAvatarUri = (value) => {
  if (!value) return null;

  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:image")
  ) {
    return value;
  }

  return `data:image/jpeg;base64,${value}`;
};

// SECTION HEADER
function SectionHeader({ title, icon }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionAccent} />

      <Text style={styles.sectionTitle}>{title}</Text>

      {icon ? (
        <Ionicons
          name={icon}
          size={17}
          color={COLORS.muted}
          style={{ marginLeft: "auto" }}
        />
      ) : null}
    </View>
  );
}

// MENU ITEM
function MenuItem({
  icon,
  title,
  subtitle,
  onPress,
  iconColor = COLORS.primary,
  iconBackground = COLORS.primaryLight,
  showDivider = true,
}) {
  return (
    <>
      <TouchableOpacity
        style={styles.menuItem}
        activeOpacity={0.75}
        onPress={onPress}
      >
        <View style={[styles.menuIconBox, { backgroundColor: iconBackground }]}>
          <Ionicons name={icon} size={21} color={iconColor} />
        </View>

        <View style={styles.menuContent}>
          <Text style={styles.menuTitle}>{title}</Text>

          {subtitle ? (
            <Text style={styles.menuSubtitle}>{subtitle}</Text>
          ) : null}
        </View>

        <Ionicons name="chevron-forward" size={19} color="#A0A8B5" />
      </TouchableOpacity>

      {showDivider && <View style={styles.menuDivider} />}
    </>
  );
}

// PROFILE CARD
function ProfileCard({
  profile,
  avatar,
  uploadingAvatar,
  onPickImage,
  onEditProfile,
}) {
  return (
    <View style={styles.profileCard}>
      <View style={styles.profileTop}>
        <TouchableOpacity
          style={styles.avatarWrapper}
          activeOpacity={0.8}
          onPress={onPickImage}
          disabled={uploadingAvatar}
        >
          <Image
            source={avatar ? { uri: avatar } : avatar_default}
            style={styles.avatar}
          />

          {uploadingAvatar ? (
            <View style={styles.avatarLoading}>
              <ActivityIndicator color="#FFFFFF" size="small" />
            </View>
          ) : (
            <View style={styles.cameraBadge}>
              <Ionicons name="camera" size={14} color="#FFFFFF" />
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.profileInfo}>
          <Text style={styles.welcomeText}>Xin chào,</Text>

          <Text style={styles.profileName} numberOfLines={2}>
            {profile?.full_name || profile?.fullName || "Khách hàng KingTech"}
          </Text>

          <View style={styles.emailRow}>
            <Ionicons name="mail-outline" size={14} color={COLORS.secondary} />

            <Text style={styles.profileEmail} numberOfLines={1}>
              {profile?.email || "Chưa có email"}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.profileDivider} />

      <TouchableOpacity
        style={styles.editProfileButton}
        activeOpacity={0.8}
        onPress={onEditProfile}
      >
        <Ionicons name="create-outline" size={19} color={COLORS.primary} />

        <Text style={styles.editProfileText}>Chỉnh sửa hồ sơ</Text>

        <Ionicons name="arrow-forward" size={18} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );
}

// WALLET CARD
function WalletCard({ wallet, loading, error, onOpen, onHistory, onRetry }) {
  return (
    <View style={styles.walletSection}>
      <View style={styles.walletHeading}>
        <SectionHeader title="Ví điện tử" icon="wallet-outline" />

        <View style={styles.secureLabel}>
          <Ionicons name="shield-checkmark" size={13} color={COLORS.green} />

          <Text style={styles.secureText}>Bảo mật</Text>
        </View>
      </View>

      <View style={styles.walletCard}>
        <View style={styles.walletCircleOne} />
        <View style={styles.walletCircleTwo} />

        <View style={styles.walletTop}>
          <View style={styles.walletBrand}>
            <View style={styles.walletLogo}>
              <Ionicons name="wallet" size={23} color={COLORS.primary} />
            </View>

            <View>
              <Text style={styles.walletBrandName}>KingTech Pay</Text>

              <Text style={styles.walletBrandSubtitle}>
                Ví thanh toán KingTech
              </Text>
            </View>
          </View>

          <Ionicons name="sparkles-outline" size={23} color="#FFD6B5" />
        </View>

        <View style={styles.balanceSection}>
          <Text style={styles.balanceLabel}>Số dư khả dụng</Text>

          {loading ? (
            <ActivityIndicator
              size="small"
              color="#FFFFFF"
              style={styles.balanceLoading}
            />
          ) : (
            <Text
              style={styles.balanceAmount}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {wallet ? formatMoney(wallet.balance) : "-- ₫"}
            </Text>
          )}
        </View>

        <View style={styles.walletBottom}>
          <View style={styles.walletStatus}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: wallet ? "#86EFAC" : "#FDE68A",
                },
              ]}
            />

            <Text style={styles.walletStatusText} numberOfLines={2}>
              {wallet
                ? wallet.hasPin
                  ? "Đã thiết lập mã PIN"
                  : "Chưa thiết lập mã PIN"
                : error || "Chưa có thông tin ví"}
            </Text>
          </View>

          <Text style={styles.walletCurrency}>VND</Text>
        </View>
      </View>

      <View style={styles.walletActions}>
        <TouchableOpacity
          style={styles.walletActionPrimary}
          activeOpacity={0.8}
          onPress={onOpen}
          disabled={loading || !wallet?.walletId}
        >
          <Ionicons name="wallet-outline" size={19} color="#FFFFFF" />

          <Text style={styles.walletActionPrimaryText}>Mở ví</Text>

          <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.walletActionSecondary}
          activeOpacity={0.8}
          onPress={onHistory}
          disabled={loading || !wallet?.walletId}
        >
          <Ionicons name="receipt-outline" size={19} color={COLORS.primary} />

          <Text style={styles.walletActionSecondaryText}>Lịch sử</Text>
        </TouchableOpacity>
      </View>

      {!loading && error ? (
        <TouchableOpacity
          style={styles.retryButton}
          onPress={onRetry}
          activeOpacity={0.8}
        >
          <Ionicons name="refresh-outline" size={15} color={COLORS.primary} />

          <Text style={styles.retryText}>Tải lại ví</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

// LOGOUT BUTTON
function LogoutButton({ loading, onPress }) {
  return (
    <TouchableOpacity
      style={styles.logoutButton}
      activeOpacity={0.8}
      onPress={onPress}
      disabled={loading}
    >
      <View style={styles.logoutIcon}>
        <Ionicons name="log-out-outline" size={21} color={COLORS.red} />
      </View>

      <View style={styles.logoutContent}>
        <Text style={styles.logoutText}>
          {loading ? "Đang đăng xuất..." : "Đăng xuất"}
        </Text>

        <Text style={styles.logoutSubtitle}>Thoát khỏi tài khoản hiện tại</Text>
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.red} size="small" />
      ) : (
        <Ionicons name="chevron-forward" size={19} color="#FCA5A5" />
      )}
    </TouchableOpacity>
  );
}

// MAIN SCREEN
export default function AccountScreen({ navigation }) {
  const [profile, setProfile] = useState(null);
  const [avatar, setAvatar] = useState(null);

  const [wallet, setWallet] = useState(null);
  const [walletLoading, setWalletLoading] = useState(true);
  const [walletError, setWalletError] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // AUTH
  const getAuth = useCallback(async () => {
    const [token, userId] = await Promise.all([getToken(), getUserId()]);

    if (!token || !userId) return null;

    return { userId };
  }, []);

  // FETCH PROFILE
  const fetchProfile = useCallback(async () => {
    try {
      const auth = await getAuth();

      if (!auth?.userId) {
        setProfile(null);
        return;
      }

      const res = await apiGet(`/customer/profile/id=${auth.userId}`);

      const data = res?.data ?? res;

      setProfile(data);
      setAvatar(getAvatarUri(data?.avatarBase64));
    } catch (error) {
      console.log(
        "FETCH PROFILE ERROR:",
        error?.response?.data || error.message,
      );
    }
  }, [getAuth]);

  // FETCH WALLET
  const fetchWallet = useCallback(async () => {
    setWalletLoading(true);
    setWalletError(null);

    try {
      const auth = await getAuth();

      if (!auth?.userId) {
        setWallet(null);
        setWalletError("Vui lòng đăng nhập để xem ví");
        return;
      }

      const res = await apiGet("/wallet/my-wallets");

      const responseData = res?.data ?? res;

      const wallets = Array.isArray(responseData)
        ? responseData
        : Array.isArray(responseData?.content)
          ? responseData.content
          : responseData && typeof responseData === "object"
            ? [responseData]
            : [];

      const selected = wallets.find(
        (item) => item && (item.walletId || item.idWallet || item.id),
      );

      if (!selected) {
        setWallet(null);
        setWalletError("Tài khoản của bạn chưa có ví KingTech Pay");
        return;
      }

      setWallet({
        walletId: selected.walletId ?? selected.idWallet ?? selected.id,

        balance: selected.balance ?? 0,

        hasPin: selected.hasPin ?? Boolean(selected.code),
      });
    } catch (error) {
      const status = error?.response?.status;

      setWallet(null);

      setWalletError(
        status === 401
          ? "Phiên đăng nhập đã hết hạn"
          : status === 403
            ? "Bạn không có quyền xem ví này"
            : "Không tải được ví. Kéo xuống để thử lại",
      );
    } finally {
      setWalletLoading(false);
    }
  }, [getAuth]);

  // LOAD ALL DATA
  const loadData = useCallback(async () => {
    try {
      await Promise.all([fetchProfile(), fetchWallet()]);
    } finally {
      setLoading(false);
    }
  }, [fetchProfile, fetchWallet]);

  // LOAD WHEN FOCUS
  useFocusEffect(
    useCallback(() => {
      let active = true;

      const load = async () => {
        setLoading(true);

        try {
          await loadData();
        } finally {
          if (!active) return;
        }
      };

      load();

      return () => {
        active = false;
      };
    }, [loadData]),
  );

  // REFRESH
  const onRefresh = useCallback(async () => {
    setRefreshing(true);

    try {
      await loadData();
    } finally {
      setRefreshing(false);
    }
  }, [loadData]);

  // PICK AVATAR
  const pickImage = async () => {
    if (uploadingAvatar) return;

    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        showToast("error", "Bạn cần cấp quyền truy cập thư viện ảnh");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      await uploadAvatar(result.assets[0]);
    } catch (error) {
      showToast("error", "Không thể chọn ảnh");
    }
  };

  // UPLOAD AVATAR
  const uploadAvatar = async (asset) => {
    if (uploadingAvatar) return;

    const oldAvatar = avatar;

    try {
      setUploadingAvatar(true);

      const userId = await getUserId();

      if (!userId) {
        throw new Error("Không tìm thấy tài khoản");
      }

      if (!asset?.uri) {
        throw new Error("Ảnh không hợp lệ");
      }

      setAvatar(asset.uri);

      const formData = new FormData();

      formData.append("id_user", String(userId));

      formData.append("avatar", {
        uri: asset.uri,
        name: asset.fileName || "avatar.jpg",
        type: asset.mimeType || "image/jpeg",
      });

      const response = await apiUpload(
        "/customer/profile/avatar/",
        formData,
        "put",
      );
      showToast("success", "Cập nhật ảnh đại diện thành công");

      await fetchProfile();
    } catch (error) {

      setAvatar(oldAvatar);

      showToast(
        "error",
        error.response?.data?.message ||
          error.message ||
          "Cập nhật ảnh đại diện thất bại",
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  // OPEN WALLET
  const openWallet = () => {
    if (!wallet?.walletId) {
      showToast("error", "Không tìm thấy ví KingTech Pay của bạn");
      return;
    }

    navigation.navigate("KingTechPay", {
      walletId: wallet.walletId,
    });
  };

  // OPEN TRANSACTIONS
  const openTransactions = () => {
    if (!wallet?.walletId) {
      showToast("error", "Không tìm thấy thông tin ví");
      return;
    }

    navigation.navigate("WalletTransactions", {
      walletId: wallet.walletId,
    });
  };

  // LOGOUT
  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      await logout();

      try {
        await disconnectWebSocket();
      } catch (error) {
        console.log("DISCONNECT ERROR:", error.message);
      }

      showToast("success", "Đăng xuất thành công");

      navigation.reset({
        index: 0,
        routes: [{ name: "Login" }],
      });
    } catch (error) {
      showToast("error", "Đăng xuất thất bại");
    } finally {
      setLoggingOut(false);
    }
  };

  // RENDER
  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.headerSubtitle}>KINGTECH</Text>

            <Text style={styles.headerTitle}>Tài khoản của tôi</Text>
          </View>

          <View style={styles.headerIcon}>
            <Ionicons name="person-outline" size={22} color={COLORS.primary} />
          </View>
        </View>

        <View style={styles.profileSection}>
          {loading && !profile ? (
            <View style={styles.profileLoading}>
              <ActivityIndicator color={COLORS.primary} size="small" />

              <Text style={styles.profileLoadingText}>
                Đang tải thông tin...
              </Text>
            </View>
          ) : (
            <ProfileCard
              profile={profile}
              avatar={avatar}
              uploadingAvatar={uploadingAvatar}
              onPickImage={pickImage}
              onEditProfile={() =>
                navigation.navigate("EditProfile", {
                  profile,
                })
              }
            />
          )}
        </View>

        <WalletCard
          wallet={wallet}
          loading={walletLoading}
          error={walletError}
          onOpen={openWallet}
          onHistory={openTransactions}
          onRetry={fetchWallet}
        />
        <View style={styles.section}>
          <SectionHeader
            title="Tài khoản & bảo mật"
            icon="shield-checkmark-outline"
          />

          <View style={styles.menuCard}>
            <MenuItem
              icon="lock-closed-outline"
              title="Đổi mật khẩu"
              subtitle="Cập nhật mật khẩu đăng nhập"
              onPress={() =>
                navigation.navigate("ChangePassword", {
                  email: profile?.email,
                })
              }
            />

            <MenuItem
              icon="mail-outline"
              title="Đổi địa chỉ email"
              subtitle="Quản lý email tài khoản"
              iconColor={COLORS.blue}
              iconBackground={COLORS.blueLight}
              onPress={() =>
                navigation.navigate("ChangeEmail", {
                  email: profile?.email,
                })
              }
              showDivider={false}
            />
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader title="Hỗ trợ & tiện ích" icon="headset-outline" />

          <View style={styles.menuCard}>
            <MenuItem
              icon="help-circle-outline"
              title="Trung tâm trợ giúp"
              subtitle="Giải đáp và hỗ trợ khách hàng"
              iconColor={COLORS.green}
              iconBackground={COLORS.greenLight}
              onPress={() => navigation.navigate("Help")}
            />

            <MenuItem
              icon="settings-outline"
              title="Cài đặt"
              subtitle="Tùy chỉnh trải nghiệm ứng dụng"
              iconColor={COLORS.purple}
              iconBackground={COLORS.purpleLight}
              showDivider={false}
              onPress={() => navigation.navigate("Settings")}
            />
          </View>
        </View>

        <LogoutButton loading={loggingOut} onPress={handleLogout} />

        <View style={styles.footer}>
          <Text style={styles.footerBrand}>KINGTECH</Text>

          <Text style={styles.footerText}>
            Dịch vụ sửa chữa tiện lợi, nhanh chóng
          </Text>

          <Text style={styles.footerVersion}>Tài khoản khách hàng</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// STYLES
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // HEADER
  header: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  headerSubtitle: {
    fontSize: 10,
    color: COLORS.primary,
    fontWeight: "900",
    letterSpacing: 2,
    marginBottom: 4,
  },

  headerTitle: {
    fontSize: 21,
    color: COLORS.text,
    fontWeight: "800",
  },

  headerIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  // PROFILE
  profileSection: {
    marginHorizontal: 16,
    marginTop: 16,
  },

  profileCard: {
    backgroundColor: COLORS.white,
    borderRadius: 19,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  profileTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatarWrapper: {
    marginRight: 14,
  },

  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 3,
    borderColor: COLORS.primaryLight,
    backgroundColor: "#F1F5F9",
  },

  cameraBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarLoading: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 38,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },

  profileInfo: {
    flex: 1,
  },

  welcomeText: {
    fontSize: 12,
    color: COLORS.secondary,
    marginBottom: 4,
  },

  profileName: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 7,
  },

  emailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  profileEmail: {
    fontSize: 11,
    color: COLORS.secondary,
    flexShrink: 1,
  },

  profileDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
  },

  editProfileButton: {
    height: 46,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    gap: 10,
  },

  editProfileText: {
    flex: 1,
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: "800",
  },

  profileLoading: {
    minHeight: 130,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 9,
  },

  profileLoadingText: {
    color: COLORS.secondary,
    fontSize: 12,
  },

  // SECTION
  section: {
    marginHorizontal: 16,
    marginTop: 23,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 12,
  },

  sectionAccent: {
    width: 4,
    height: 19,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.text,
  },

  // WALLET
  walletSection: {
    marginHorizontal: 16,
    marginTop: 23,
  },

  walletHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  secureLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.greenLight,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
  },

  secureText: {
    fontSize: 10,
    fontWeight: "700",
    color: COLORS.green,
  },

  walletCard: {
    backgroundColor: "#172033",
    borderRadius: 21,
    padding: 19,
    minHeight: 190,
    overflow: "hidden",

    shadowColor: "#172033",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.13,
    shadowRadius: 9,
    elevation: 4,
  },

  walletCircleOne: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(255,102,0,0.13)",
    right: -110,
    top: -100,
  },

  walletCircleTwo: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 23,
    borderColor: "rgba(255,255,255,0.025)",
    right: -40,
    bottom: -100,
  },

  walletTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  walletBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  walletLogo: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },

  walletBrandName: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: "800",
  },

  walletBrandSubtitle: {
    color: "#B6C0D1",
    fontSize: 10,
    marginTop: 3,
  },

  balanceSection: {
    marginTop: 21,
    marginBottom: 19,
  },

  balanceLabel: {
    color: "#C3CCDA",
    fontSize: 11,
    marginBottom: 7,
  },

  balanceAmount: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: 0.2,
  },

  balanceLoading: {
    alignSelf: "flex-start",
    marginTop: 10,
    marginBottom: 9,
  },

  walletBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  walletStatus: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  walletStatusText: {
    color: "#D0D8E4",
    fontSize: 10,
    flexShrink: 1,
  },

  walletCurrency: {
    color: "#A5B4C7",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
  },

  // WALLET ACTIONS
  walletActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },

  walletActionPrimary: {
    flex: 1.3,
    height: 47,
    backgroundColor: COLORS.primary,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  walletActionPrimaryText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
  },

  walletActionSecondary: {
    flex: 1,
    height: 47,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  walletActionSecondaryText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "700",
  },

  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 10,
    padding: 5,
  },

  retryText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
  },

  // MENU
  menuCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
  },

  menuIconBox: {
    width: 43,
    height: 43,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  menuContent: {
    flex: 1,
  },

  menuTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 4,
  },

  menuSubtitle: {
    fontSize: 10,
    color: COLORS.secondary,
  },

  menuDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginLeft: 55,
  },

  // LOGOUT
  logoutButton: {
    marginHorizontal: 16,
    marginTop: 24,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FEE2E2",
  },

  logoutIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: COLORS.redLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  logoutContent: {
    flex: 1,
  },

  logoutText: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.red,
  },

  logoutSubtitle: {
    fontSize: 10,
    color: COLORS.secondary,
    marginTop: 4,
  },

  // FOOTER
  footer: {
    alignItems: "center",
    paddingTop: 26,
    paddingBottom: 35,
  },

  footerBrand: {
    fontSize: 13,
    fontWeight: "900",
    color: "#AEB7C5",
    letterSpacing: 3,
    marginBottom: 5,
  },

  footerText: {
    fontSize: 10,
    color: "#AEB7C5",
  },

  footerVersion: {
    fontSize: 9,
    color: "#C0C7D1",
    marginTop: 5,
  },
});

import React, { useCallback, useContext, useEffect, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { apiGet } from "../../../utils/api";
import { showToast } from "../../../utils/showToast";

import { NotificationContext } from "../../../Contexts/NotificationProvider ";

const COLORS = {
  primary: "#F97316",
  primaryDark: "#EA580C",
  primaryLight: "#FFF7ED",

  background: "#F4F6FA",
  white: "#FFFFFF",

  text: "#172033",
  secondary: "#64748B",
  muted: "#94A3B8",

  border: "#E8EDF4",

  green: "#16A36A",
  blue: "#2563EB",
  red: "#DC2626",
  yellow: "#D97706",
};

const formatTime = (dateTime) => {
  if (!dateTime) return "";

  if (typeof dateTime === "string") {
    const value = dateTime.trim();

    // dd-MM-yyyy HH:mm:ss
    const match = value.match(/^(\d{2})-(\d{2})-(\d{4})[ T](\d{2}):(\d{2})/);

    if (match) {
      const [, day, month, year, hour, minute] = match;

      return `${hour}:${minute} ${day}/${month}/${year}`;
    }

    // ISO hoặc định dạng ngày khác
    const date = new Date(value);

    if (!Number.isNaN(date.getTime())) {
      const pad = (n) => String(n).padStart(2, "0");

      return `${pad(date.getHours())}:${pad(
        date.getMinutes(),
      )} ${pad(date.getDate())}/${pad(
        date.getMonth() + 1,
      )}/${date.getFullYear()}`;
    }

    return value;
  }

  if (Array.isArray(dateTime) && dateTime.length >= 5) {
    const [year, month, day, hour, minute] = dateTime;

    const pad = (n) => String(n ?? 0).padStart(2, "0");

    return `${pad(hour)}:${pad(minute)} ${pad(day)}/${pad(month)}/${year}`;
  }

  return "";
};

const getNotificationStyle = (type) => {
  switch (String(type || "").toUpperCase()) {
    case "REQUEST_CREATED":
      return {
        icon: "briefcase-outline",
        color: COLORS.primary,
        background: "#FFF1E6",
        label: "Công việc mới",
      };

    case "PAYMENT_SUCCESS":
      return {
        icon: "wallet-outline",
        color: COLORS.green,
        background: "#E7F8EF",
        label: "Thanh toán",
      };

    case "ASSIGNED":
      return {
        icon: "checkmark-circle-outline",
        color: COLORS.blue,
        background: "#EFF6FF",
        label: "Phân công",
      };

    case "COMPLETED":
      return {
        icon: "checkmark-done-circle-outline",
        color: COLORS.green,
        background: "#E7F8EF",
        label: "Hoàn thành",
      };

    case "CANCELLED":
      return {
        icon: "close-circle-outline",
        color: COLORS.red,
        background: "#FEE2E2",
        label: "Đã hủy",
      };

    default:
      return {
        icon: "notifications-outline",
        color: COLORS.primary,
        background: COLORS.primaryLight,
        label: "Thông báo",
      };
  }
};


const Header = ({ navigation }) => {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
        activeOpacity={0.7}
      >
        <Ionicons name="arrow-back" size={22} color={COLORS.text} />
      </TouchableOpacity>

      <View style={styles.headerInfo}>
        <Text style={styles.headerTitle}>Chi tiết thông báo</Text>

        <Text style={styles.headerSubtitle}>Nội dung cập nhật từ KingTech</Text>
      </View>

      <View style={styles.headerIcon}>
        <Ionicons
          name="notifications-outline"
          size={21}
          color={COLORS.primary}
        />
      </View>
    </View>
  );
};


const ReadStatus = ({ isRead }) => {
  return (
    <View
      style={[
        styles.readBadge,
        {
          backgroundColor: isRead ? "#E7F8EF" : "#FFF7ED",
        },
      ]}
    >
      <View
        style={[
          styles.readDot,
          {
            backgroundColor: isRead ? COLORS.green : COLORS.yellow,
          },
        ]}
      />

      <Text
        style={[
          styles.readText,
          {
            color: isRead ? COLORS.green : COLORS.yellow,
          },
        ]}
      >
        {isRead ? "Đã đọc" : "Chưa đọc"}
      </Text>
    </View>
  );
};


const NotificationCard = ({ notification }) => {
  const typeStyle = getNotificationStyle(notification.type);

  return (
    <View style={styles.card}>

      <View style={styles.cardTop}>
        <View
          style={[
            styles.notificationIcon,
            { backgroundColor: typeStyle.background },
          ]}
        >
          <Ionicons name={typeStyle.icon} size={27} color={typeStyle.color} />
        </View>

        <View style={styles.cardTopInfo}>
          <Text style={styles.typeLabel}>{typeStyle.label}</Text>

          <ReadStatus isRead={notification.isRead} />
        </View>
      </View>

      <Text style={styles.notificationTitle}>
        {notification.title || "Thông báo"}
      </Text>

      <View style={styles.timeContainer}>
        <View style={styles.timeIcon}>
          <Ionicons name="time-outline" size={16} color={COLORS.primary} />
        </View>

        <View>
          <Text style={styles.timeLabel}>Thời gian nhận</Text>

          <Text style={styles.timeValue}>
            {notification.time || "Không có thời gian"}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.contentHeader}>
        <View style={styles.contentIndicator} />

        <Text style={styles.contentTitle}>Nội dung thông báo</Text>
      </View>

      <View style={styles.messageBox}>
        <Text style={styles.messageText}>
          {notification.content || "Không có nội dung thông báo."}
        </Text>
      </View>

      <View style={styles.securityNote}>
        <Ionicons
          name="shield-checkmark-outline"
          size={18}
          color={COLORS.green}
        />

        <Text style={styles.securityText}>
          Thông tin được gửi từ hệ thống KingTech.
        </Text>
      </View>
    </View>
  );
};


const OrderButton = ({ onPress }) => {
  return (
    <TouchableOpacity
      style={styles.orderButton}
      activeOpacity={0.85}
      onPress={onPress}
    >
      <View style={styles.orderButtonIcon}>
        <Ionicons name="briefcase-outline" size={19} color={COLORS.white} />
      </View>

      <View style={styles.orderButtonInfo}>
        <Text style={styles.orderButtonTitle}>Xem chi tiết đơn hàng</Text>

        <Text style={styles.orderButtonSubtitle}>
          Kiểm tra thông tin công việc
        </Text>
      </View>

      <Ionicons name="chevron-forward" size={21} color={COLORS.white} />
    </TouchableOpacity>
  );
};


const EmptyState = ({ onRetry }) => {
  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Ionicons
          name="notifications-off-outline"
          size={43}
          color={COLORS.muted}
        />
      </View>

      <Text style={styles.emptyTitle}>Không có dữ liệu thông báo</Text>

      <Text style={styles.emptyDescription}>
        Không thể tìm thấy thông tin thông báo này. Vui lòng thử tải lại.
      </Text>

      <TouchableOpacity
        style={styles.retryButton}
        onPress={onRetry}
        activeOpacity={0.8}
      >
        <Ionicons name="refresh" size={17} color={COLORS.white} />

        <Text style={styles.retryText}>Thử lại</Text>
      </TouchableOpacity>
    </View>
  );
};


export default function NotificationTechDetailScreen({ route, navigation }) {
  const params = route?.params || {};

  const initialNotification = params.notification || {};

  // Hỗ trợ cả 2 kiểu truyền params
  const id_notify =
    initialNotification.id_notify ??
    initialNotification.id ??
    params.id_notify ??
    params.id;

  const id_user_notify =
    initialNotification.id_user_notify ??
    initialNotification.idUserNotify ??
    params.id_user_notify ??
    params.idUserNotify;

  const { setNotifications, setUnreadCount } = useContext(NotificationContext);

  const [notification, setNotification] = useState(
    Object.keys(initialNotification).length ? initialNotification : null,
  );

  const [loading, setLoading] = useState(true);


  const updateReadStatus = useCallback(
    (detail) => {
      if (!detail?.isRead) return;

      setNotifications((prev) => {
        const updated = (prev || []).map((item) => {
          const itemNotifyId = item.id_notify ?? item.id;

          const itemUserNotifyId = item.id_user_notify ?? item.idUserNotify;

          const sameNotification =
            String(itemNotifyId) === String(detail.id_notify) &&
            String(itemUserNotifyId) === String(detail.id_user_notify);

          if (!sameNotification) return item;

          return {
            ...item,
            isRead: true,
            statusId: detail.statusId,
            status_id: detail.statusId,
            nameStatus: "READ",
            name_status: "READ",
          };
        });

        setUnreadCount(updated.filter((item) => !item.isRead).length);

        return updated;
      });
    },
    [setNotifications, setUnreadCount],
  );

  const fetchDetail = useCallback(async () => {
    try {
      setLoading(true);

      if (!id_notify || !id_user_notify) {
        showToast("error", "Thiếu thông tin thông báo");
        setNotification(null);
        return;
      }

      const json = await apiGet("/user/notification/", {
        params: {
          id_user_notifi: id_user_notify,
          id_notify: id_notify,
        },
      });

      if (!json?.data) {
        setNotification(null);
        showToast(
          "error",
          json?.message || "Không lấy được chi tiết thông báo",
        );
        return;
      }

      const n = json.data;

      const nameStatus = String(n.name_status ?? n.nameStatus ?? "")
        .trim()
        .toUpperCase();

      const detail = {
        id: n.id_notify,
        id_notify: n.id_notify,

        title: n.title || "Thông báo",

        content: n.message || "",

        time: formatTime(n.dateTime),

        type: n.type,

        idType: n.id_type,

        id_user_notify: n.id_user_notify ?? id_user_notify,

        idUserNotify: n.id_user_notify ?? id_user_notify,

        statusId: n.status_id,

        nameStatus,

        // Chuẩn hóa trạng thái
        isRead: nameStatus === "READ",

        dateTime: n.dateTime,

        createdAt: n.created_at,

        updatedAt: n.updated_at,
      };

      setNotification(detail);

      updateReadStatus(detail);
    } catch (error) {

      setNotification(null);

      const data = error?.response?.data;

      showToast(
        "error",
        data?.message ||
          data?.error ||
          error?.message ||
          "Không thể tải chi tiết thông báo",
      );
    } finally {
      setLoading(false);
    }
  }, [id_notify, id_user_notify, updateReadStatus]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const handleViewOrder = () => {
    const orderId = notification?.idType;

    if (!orderId) {
      showToast("error", "Không tìm thấy mã đơn hàng");
      return;
    }

    navigation.navigate("RequestTechDetail", {
      orderId: String(orderId),
    });
  };

  const isRequestNotification =
    String(notification?.type || "").toUpperCase() === "REQUEST_CREATED";

  if (loading) {
    return (
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

        <Header navigation={navigation} />

        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />

          <Text style={styles.loadingText}>Đang tải chi tiết thông báo...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!notification) {
    return (
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

        <Header navigation={navigation} />

        <EmptyState onRetry={fetchDetail} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <Header navigation={navigation} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >

        <View style={styles.pageIntro}>
          <Text style={styles.pageTitle}>Thông tin chi tiết</Text>

          <Text style={styles.pageDescription}>
            Nội dung thông báo và những cập nhật mới nhất từ hệ thống.
          </Text>
        </View>

        <NotificationCard notification={notification} />

        {isRequestNotification && (
          <View style={styles.orderSection}>
            <Text style={styles.orderSectionTitle}>Công việc liên quan</Text>

            <Text style={styles.orderSectionDescription}>
              Bạn có thể xem thông tin chi tiết công việc được gửi trong thông
              báo này.
            </Text>

            <OrderButton onPress={handleViewOrder} />
          </View>
        )}

        <TouchableOpacity
          style={styles.backAction}
          activeOpacity={0.8}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={18} color={COLORS.primary} />

          <Text style={styles.backActionText}>
            Quay lại danh sách thông báo
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // HEADER

  header: {
    minHeight: 76,
    backgroundColor: COLORS.white,
    paddingHorizontal: 17,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#F3F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  headerInfo: {
    flex: 1,
    marginLeft: 12,
  },

  headerTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
  },

  headerSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 4,
  },

  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  // SCROLL

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 8,
  },

  // INTRO

  pageIntro: {
    marginBottom: 17,
  },

  pageTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.text,
  },

  pageDescription: {
    fontSize: 12,
    color: COLORS.muted,
    lineHeight: 19,
    marginTop: 6,
  },

  // CARD

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },

  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 17,
  },

  notificationIcon: {
    width: 57,
    height: 57,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
  },

  cardTopInfo: {
    flex: 1,
    marginLeft: 13,
    alignItems: "flex-start",
    gap: 7,
  },

  typeLabel: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: "700",
  },

  // STATUS

  readBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },

  readDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    marginRight: 6,
  },

  readText: {
    fontSize: 10,
    fontWeight: "800",
  },

  // TITLE

  notificationTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
    lineHeight: 27,
  },

  // TIME

  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    padding: 12,
    borderRadius: 13,
    marginTop: 17,
  },

  timeIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 11,
  },

  timeLabel: {
    fontSize: 10,
    color: COLORS.muted,
    fontWeight: "600",
  },

  timeValue: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: "700",
    marginTop: 4,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 19,
  },

  // MESSAGE

  contentHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 11,
  },

  contentIndicator: {
    width: 4,
    height: 17,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
    marginRight: 9,
  },

  contentTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
  },

  messageBox: {
    backgroundColor: "#F8FAFC",
    borderRadius: 13,
    padding: 15,
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },

  messageText: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 24,
  },

  // SECURITY

  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    borderRadius: 11,
    padding: 11,
    marginTop: 17,
  },

  securityText: {
    flex: 1,
    color: COLORS.green,
    fontSize: 11,
    fontWeight: "600",
    marginLeft: 8,
  },

  // ORDER

  orderSection: {
    marginTop: 23,
  },

  orderSectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.text,
  },

  orderSectionDescription: {
    fontSize: 12,
    color: COLORS.muted,
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 13,
  },

  orderButton: {
    minHeight: 72,
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },

  orderButtonIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },

  orderButtonInfo: {
    flex: 1,
    marginLeft: 12,
  },

  orderButtonTitle: {
    fontSize: 13,
    color: COLORS.white,
    fontWeight: "800",
  },

  orderButtonSubtitle: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 10,
    marginTop: 5,
  },

  // BACK

  backAction: {
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    gap: 9,
  },

  backActionText: {
    fontSize: 13,
    color: COLORS.primaryDark,
    fontWeight: "700",
  },

  // LOADING

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },

  loadingText: {
    marginTop: 13,
    color: COLORS.secondary,
    fontSize: 13,
  },

  // EMPTY

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
    backgroundColor: COLORS.background,
  },

  emptyIcon: {
    width: 95,
    height: 95,
    borderRadius: 28,
    backgroundColor: "#E9EEF5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center",
  },

  emptyDescription: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 8,
  },

  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    paddingHorizontal: 23,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
    gap: 8,
  },

  retryText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
  },
});

import React, { useCallback, useContext, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { apiGet, getUserId } from "../../../utils/api";
import { showToast } from "../../../utils/showToast";
import { NotificationContext } from "../../../Contexts/NotificationProvider ";

// COLORS
const COLORS = {
  primary: "#F97316",
  primaryLight: "#FFF7ED",
  primaryBorder: "#FED7AA",

  background: "#F8FAFC",
  white: "#FFFFFF",

  text: "#172033",
  secondary: "#64748B",
  muted: "#94A3B8",
  border: "#E9EEF5",

  green: "#16A34A",
  greenLight: "#F0FDF4",

  red: "#EF4444",
};

// NORMALIZE STATUS
const normalizeStatus = (value) => {
  return String(value ?? "")
    .trim()
    .toUpperCase();
};

// FORMAT TIME
const formatTime = (value) => {
  if (!value) return "";

  const pad = (n) => String(n ?? 0).padStart(2, "0");

  if (Array.isArray(value) && value.length >= 5) {
    const [year, month, day, hour, minute] = value;

    return `${pad(hour)}:${pad(minute)} ${pad(day)}/${pad(month)}/${year}`;
  }

  if (typeof value === "string") {
    const match = value.match(
      /^(\d{2})-(\d{2})-(\d{4})\s+(\d{2}):(\d{2})(?::\d{2})?$/,
    );

    if (match) {
      const [, day, month, year, hour, minute] = match;

      return `${hour}:${minute} ${day}/${month}/${year}`;
    }

    const date = new Date(value);

    if (!Number.isNaN(date.getTime())) {
      return `${pad(date.getHours())}:${pad(date.getMinutes())} ${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
    }
  }

  return String(value);
};

// GET TIMESTAMP
const getTimeValue = (value) => {
  if (!value) return 0;

  if (Array.isArray(value) && value.length >= 3) {
    const [year, month, day, hour = 0, minute = 0, second = 0] = value;

    return new Date(year, month - 1, day, hour, minute, second).getTime() || 0;
  }

  if (typeof value === "string") {
    const match = value.match(
      /^(\d{2})-(\d{2})-(\d{4})\s+(\d{2}):(\d{2})(?::(\d{2}))?$/,
    );

    if (match) {
      const [, day, month, year, hour, minute, second = "0"] = match;

      return (
        new Date(
          Number(year),
          Number(month) - 1,
          Number(day),
          Number(hour),
          Number(minute),
          Number(second),
        ).getTime() || 0
      );
    }
  }

  const parsed = new Date(value).getTime();

  return Number.isFinite(parsed) ? parsed : 0;
};

// MAP NOTIFICATION
const mapNotification = (item) => {
  const nameStatus = normalizeStatus(item.name_status ?? item.nameStatus);

  return {
    id: item.id_notify,
    id_notify: item.id_notify,

    idUserNotify: item.id_user_notify,
    id_user_notify: item.id_user_notify,

    title: item.title || "Thông báo",
    content: item.message || "",
    time: formatTime(item.dateTime),

    isRead: nameStatus === "READ",

    statusId: item.status_id,
    status_id: item.status_id,

    nameStatus,
    name_status: nameStatus,

    type: item.type,
    idType: item.id_type,
    id_type: item.id_type,

    dateTime: item.dateTime,
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  };
};

// CHECK READ
const isNotificationRead = (item) => {
  const status = normalizeStatus(item.name_status ?? item.nameStatus);

  if (status) {
    return status === "READ";
  }

  return item.isRead === true;
};

// GET NOTIFICATION ICON
const getNotificationIcon = (item) => {
  const text = `${item.title ?? ""} ${item.content ?? ""}`.toLowerCase();

  if (
    text.includes("thanh toán") ||
    text.includes("payment") ||
    text.includes("hóa đơn")
  ) {
    return {
      name: "wallet-outline",
      background: "#EFF6FF",
      color: "#2563EB",
    };
  }

  if (
    text.includes("đơn hàng") ||
    text.includes("yêu cầu") ||
    text.includes("đặt lịch")
  ) {
    return {
      name: "document-text-outline",
      background: "#FFF7ED",
      color: "#EA580C",
    };
  }

  if (text.includes("hoàn thành") || text.includes("thành công")) {
    return {
      name: "checkmark-circle-outline",
      background: "#F0FDF4",
      color: "#16A34A",
    };
  }

  if (text.includes("hủy") || text.includes("thất bại")) {
    return {
      name: "alert-circle-outline",
      background: "#FEF2F2",
      color: "#EF4444",
    };
  }

  return {
    name: "notifications-outline",
    background: "#FFF7ED",
    color: "#F97316",
  };
};

// NOTIFICATION CARD
function NotificationCard({ item, onPress }) {
  const isRead = isNotificationRead(item);
  const icon = getNotificationIcon(item);

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      style={[styles.notificationCard, !isRead && styles.unreadCard]}
      onPress={() => onPress(item)}
    >
      <View
        style={[styles.notificationIcon, { backgroundColor: icon.background }]}
      >
        <Ionicons name={icon.name} size={23} color={icon.color} />
      </View>

      <View style={styles.notificationContent}>
        <View style={styles.titleRow}>
          <Text
            style={[styles.notificationTitle, !isRead && styles.unreadTitle]}
            numberOfLines={1}
          >
            {item.title}
          </Text>

          {!isRead && <View style={styles.unreadDot} />}
        </View>

        <Text style={styles.notificationMessage} numberOfLines={2}>
          {item.content}
        </Text>

        <View style={styles.notificationFooter}>
          <View style={styles.timeContainer}>
            <Ionicons name="time-outline" size={13} color={COLORS.muted} />

            <Text style={styles.timeText}>
              {item.time || "Chưa xác định thời gian"}
            </Text>
          </View>

          <View
            style={[
              styles.readBadge,
              isRead ? styles.readBadgeActive : styles.unreadBadgeActive,
            ]}
          >
            <Text
              style={[
                styles.readBadgeText,
                {
                  color: isRead ? COLORS.green : COLORS.primary,
                },
              ]}
            >
              {isRead ? "Đã đọc" : "Chưa đọc"}
            </Text>
          </View>
        </View>
      </View>

      <Ionicons
        name="chevron-forward"
        size={18}
        color="#CBD5E1"
        style={styles.chevron}
      />
    </TouchableOpacity>
  );
}

// MAIN SCREEN
export default function NotificationScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const [notificationList, setNotificationList] = useState([]);

  const { setNotifications, setUnreadCount } = useContext(NotificationContext);

  // FETCH NOTIFICATIONS
  const fetchNotifications = useCallback(
    async (isActive = () => true) => {
      try {
        if (isActive()) {
          setLoading(true);
        }

        const userId = await getUserId();

        if (userId == null || userId === "") {
          if (isActive()) {
            setNotificationList([]);
            setNotifications([]);
            setUnreadCount(0);

            showToast("error", "Vui lòng đăng nhập để xem thông báo");
          }

          return;
        }

        const result = await apiGet(
          `/user/notification/id_user=${encodeURIComponent(String(userId))}`,
        );

        if (result?.success === false) {
          throw new Error(result?.message || "Không thể tải thông báo");
        }

        const list = Array.isArray(result) ? result : result?.data;

        if (!Array.isArray(list)) {
          throw new Error(result?.message || "Dữ liệu thông báo không hợp lệ");
        }

        const sorted = [...list].sort(
          (a, b) => getTimeValue(b.dateTime) - getTimeValue(a.dateTime),
        );

        const mapped = sorted.map(mapNotification);

        const unreadCount = mapped.filter(
          (item) => !isNotificationRead(item),
        ).length;

        if (!isActive()) return;

        setNotificationList(mapped);
        setNotifications(mapped);
        setUnreadCount(unreadCount);
      } catch (error) {

        if (isActive()) {
          const data = error?.response?.data;

          showToast(
            "error",
            data?.message || error?.message || "Không thể tải thông báo",
          );
        }
      } finally {
        if (isActive()) {
          setLoading(false);
        }
      }
    },
    [setNotifications, setUnreadCount],
  );

  // RELOAD WHEN SCREEN FOCUSED
  useFocusEffect(
    useCallback(() => {
      let active = true;

      fetchNotifications(() => active);

      return () => {
        active = false;
      };
    }, [fetchNotifications]),
  );

  // OPEN DETAIL
  const handlePress = useCallback(
    (item) => {
      const idNotify = item.id_notify ?? item.id;

      const idUserNotify = item.id_user_notify ?? item.idUserNotify;

      if (idNotify == null || idUserNotify == null) {
        showToast("error", "Không tìm thấy thông tin thông báo");

        return;
      }

      navigation.navigate("NotificationDetail", {
        id_notify: idNotify,
        id_user_notify: idUserNotify,
      });
    },
    [navigation],
  );

  // RENDER ITEM
  const renderItem = useCallback(
    ({ item }) => <NotificationCard item={item} onPress={handlePress} />,
    [handlePress],
  );

  const unreadCount = notificationList.filter(
    (item) => !isNotificationRead(item),
  ).length;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={21} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Thông báo</Text>

          <Text style={styles.headerSubtitle}>
            Cập nhật hoạt động tài khoản
          </Text>
        </View>

        <View style={styles.headerRight}>
          <Ionicons
            name="notifications-outline"
            size={21}
            color={COLORS.primary}
          />
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.summary}>
          <View style={styles.summaryLeft}>
            <View style={styles.summaryIcon}>
              <Ionicons name="notifications" size={20} color={COLORS.primary} />
            </View>

            <View>
              <Text style={styles.summaryTitle}>Tất cả thông báo</Text>

              <Text style={styles.summarySubtitle}>
                {notificationList.length} thông báo
              </Text>
            </View>
          </View>

          <View style={styles.unreadSummary}>
            <View style={styles.summaryDot} />

            <Text style={styles.unreadSummaryText}>{unreadCount} chưa đọc</Text>
          </View>
        </View>
        {loading && notificationList.length === 0 ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={COLORS.primary} />

            <Text style={styles.loadingText}>Đang tải thông báo...</Text>
          </View>
        ) : (
          <FlatList
            data={notificationList}
            keyExtractor={(item, index) =>
              String(
                item.id_user_notify ?? item.idUserNotify ?? item.id ?? index,
              )
            }
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl
                refreshing={loading}
                onRefresh={() => fetchNotifications()}
                colors={[COLORS.primary]}
                tintColor={COLORS.primary}
              />
            }
            contentContainerStyle={[
              styles.listContent,
              notificationList.length === 0 && styles.emptyList,
            ]}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIcon}>
                  <Ionicons
                    name="notifications-off-outline"
                    size={38}
                    color={COLORS.muted}
                  />
                </View>

                <Text style={styles.emptyTitle}>Chưa có thông báo</Text>

                <Text style={styles.emptyDescription}>
                  Các thông báo mới sẽ được hiển thị tại đây.
                </Text>

                <TouchableOpacity
                  style={styles.reloadButton}
                  onPress={() => fetchNotifications()}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="refresh-outline"
                    size={17}
                    color={COLORS.primary}
                  />

                  <Text style={styles.reloadText}>Tải lại</Text>
                </TouchableOpacity>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

// STYLES
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  // HEADER
  header: {
    height: 72,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  headerCenter: {
    flex: 1,
    marginLeft: 12,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
  },

  headerSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 3,
  },

  headerRight: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  // CONTENT
  content: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    paddingTop: 16,
  },

  // SUMMARY
  summary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.white,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 15,
  },

  summaryLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  summaryIcon: {
    width: 41,
    height: 41,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  summaryTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
  },

  summarySubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 3,
  },

  unreadSummary: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 20,
  },

  summaryDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginRight: 5,
  },

  unreadSummaryText: {
    fontSize: 10,
    fontWeight: "700",
    color: COLORS.primary,
  },

  // LIST
  listContent: {
    paddingBottom: 25,
  },

  emptyList: {
    flexGrow: 1,
  },

  // NOTIFICATION CARD
  notificationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 13,
    marginBottom: 11,

    shadowColor: "#172033",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.035,
    shadowRadius: 7,
    elevation: 2,
  },

  unreadCard: {
    borderColor: "#FED7AA",
    backgroundColor: "#FFFCF9",
  },

  notificationIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  notificationContent: {
    flex: 1,
    minWidth: 0,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  notificationTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.text,
  },

  unreadTitle: {
    fontWeight: "800",
  },

  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginLeft: 6,
  },

  notificationMessage: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },

  notificationFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 9,
    gap: 5,
  },

  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  timeText: {
    color: COLORS.muted,
    fontSize: 10,
  },

  readBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 7,
  },

  readBadgeActive: {
    backgroundColor: COLORS.greenLight,
  },

  unreadBadgeActive: {
    backgroundColor: COLORS.primaryLight,
  },

  readBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },

  chevron: {
    marginLeft: 7,
  },

  // LOADING
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    fontSize: 13,
    color: COLORS.secondary,
    marginTop: 12,
  },

  // EMPTY
  emptyContainer: {
    flex: 1,
    minHeight: 350,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 25,
  },

  emptyIcon: {
    width: 82,
    height: 82,
    borderRadius: 27,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "800",
    marginTop: 18,
  },

  emptyDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 7,
  },

  reloadButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primaryLight,
    borderRadius: 12,
    paddingHorizontal: 17,
    paddingVertical: 11,
    marginTop: 18,
    gap: 7,
  },

  reloadText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.primary,
  },
});

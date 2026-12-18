import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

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

import { showToast } from "../../../utils/showToast";
import { apiGet, getUser, getToken } from "../../../utils/api";

import { NotificationContext } from "../../../Contexts/NotificationProvider ";

const COLORS = {
  primary: "#2563EB",
  primaryDark: "#1D4ED8",
  primaryLight: "#EFF6FF",

  background: "#F5F7FB",
  white: "#FFFFFF",

  text: "#172033",
  secondary: "#64748B",
  muted: "#94A3B8",

  border: "#E8EDF4",

  green: "#059669",
  greenLight: "#ECFDF5",

  purple: "#7C3AED",
  purpleLight: "#F5F3FF",

  red: "#DC2626",
  redLight: "#FEF2F2",
};

const formatTime = (value) => {
  if (!value) return "";

  const pad = (number) => String(number ?? 0).padStart(2, "0");

  if (Array.isArray(value) && value.length >= 5) {
    const [year, month, day, hour, minute] = value;

    return `${pad(hour)}:${pad(minute)} ${pad(day)}/${pad(month)}/${year}`;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const getTimestamp = (value) => {
  if (!value) return 0;

  if (Array.isArray(value) && value.length >= 3) {
    const [year, month, day, hour = 0, minute = 0, second = 0] = value;

    return new Date(year, month - 1, day, hour, minute, second).getTime();
  }

  const timestamp = new Date(value).getTime();

  return Number.isNaN(timestamp) ? 0 : timestamp;
};

const getErrorMessage = (error) => {
  const data = error?.response?.data;

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  return (
    data?.message || data?.error || error?.message || "Không thể tải thông báo"
  );
};

const getNotificationStyle = (type) => {
  const value = String(type || "").toUpperCase();

  if (
    value.includes("REQUEST") ||
    value.includes("JOB") ||
    value.includes("ORDER")
  ) {
    return {
      icon: "briefcase-outline",
      color: COLORS.primary,
      background: COLORS.primaryLight,
      label: "Công việc",
    };
  }

  if (
    value.includes("PAYMENT") ||
    value.includes("INVOICE") ||
    value.includes("WALLET")
  ) {
    return {
      icon: "wallet-outline",
      color: COLORS.green,
      background: COLORS.greenLight,
      label: "Thanh toán",
    };
  }

  if (value.includes("ACCOUNT") || value.includes("PROFILE")) {
    return {
      icon: "person-outline",
      color: COLORS.purple,
      background: COLORS.purpleLight,
      label: "Tài khoản",
    };
  }

  if (value.includes("CANCEL") || value.includes("ERROR")) {
    return {
      icon: "alert-circle-outline",
      color: COLORS.red,
      background: COLORS.redLight,
      label: "Cảnh báo",
    };
  }

  return {
    icon: "notifications-outline",
    color: COLORS.secondary,
    background: "#F1F5F9",
    label: "Thông báo",
  };
};

const Header = ({ navigation, unreadCount }) => {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        activeOpacity={0.7}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={22} color={COLORS.text} />
      </TouchableOpacity>

      <View style={styles.headerInfo}>
        <Text style={styles.headerTitle}>Thông báo</Text>

        <Text style={styles.headerSubtitle}>
          Theo dõi các hoạt động của bạn
        </Text>
      </View>

      <View style={styles.headerBadge}>
        <Ionicons
          name="notifications-outline"
          size={18}
          color={COLORS.primary}
        />

        <Text style={styles.headerBadgeText}>
          {unreadCount > 99 ? "99+" : unreadCount}
        </Text>
      </View>
    </View>
  );
};

const SummaryCard = ({ total, unread }) => {
  return (
    <View style={styles.summaryCard}>
      <View style={styles.summaryItem}>
        <View style={styles.summaryIcon}>
          <Ionicons
            name="notifications-outline"
            size={22}
            color={COLORS.primary}
          />
        </View>

        <View style={styles.summaryInfo}>
          <Text style={styles.summaryValue}>{total}</Text>

          <Text style={styles.summaryLabel}>Tổng thông báo</Text>
        </View>
      </View>

      <View style={styles.summaryDivider} />

      <View style={styles.summaryItem}>
        <View style={styles.unreadSummaryIcon}>
          <Ionicons name="mail-unread-outline" size={22} color={COLORS.green} />
        </View>

        <View style={styles.summaryInfo}>
          <Text style={styles.summaryValue}>{unread}</Text>

          <Text style={styles.summaryLabel}>Chưa đọc</Text>
        </View>
      </View>
    </View>
  );
};

const SectionHeader = ({ total }) => {
  return (
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>Danh sách thông báo</Text>

        <Text style={styles.sectionSubtitle}>
          Các cập nhật mới nhất dành cho bạn
        </Text>
      </View>

      <View style={styles.totalBadge}>
        <Text style={styles.totalBadgeText}>{total} tin</Text>
      </View>
    </View>
  );
};

const NotificationItem = ({ item, onPress }) => {
  const typeStyle = getNotificationStyle(item.type);

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      style={[styles.notificationCard, !item.isRead && styles.unreadCard]}
      onPress={() => onPress(item)}
    >

      <View
        style={[
          styles.notificationIcon,
          { backgroundColor: typeStyle.background },
        ]}
      >
        <Ionicons name={typeStyle.icon} size={22} color={typeStyle.color} />
      </View>

      <View style={styles.notificationInfo}>
        <View style={styles.notificationTitleRow}>
          <Text
            style={[
              styles.notificationTitle,
              !item.isRead && styles.unreadTitle,
            ]}
            numberOfLines={2}
          >
            {item.title || "Thông báo mới"}
          </Text>

          {!item.isRead && <View style={styles.unreadDot} />}
        </View>

        <Text style={styles.notificationContent} numberOfLines={3}>
          {item.content || "Không có nội dung"}
        </Text>

        <View style={styles.notificationFooter}>
          <View style={styles.timeContainer}>
            <Ionicons name="time-outline" size={14} color={COLORS.muted} />

            <Text style={styles.notificationTime}>
              {item.time || "Vừa xong"}
            </Text>
          </View>

          <View
            style={[
              styles.typeBadge,
              { backgroundColor: typeStyle.background },
            ]}
          >
            <Text style={[styles.typeBadgeText, { color: typeStyle.color }]}>
              {typeStyle.label}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const EmptyNotifications = () => {
  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Ionicons
          name="notifications-off-outline"
          size={42}
          color={COLORS.muted}
        />
      </View>

      <Text style={styles.emptyTitle}>Chưa có thông báo</Text>

      <Text style={styles.emptyDescription}>
        Các cập nhật về công việc, thanh toán và tài khoản sẽ xuất hiện tại đây.
      </Text>
    </View>
  );
};


export default function NotificationScreen({ navigation }) {
  const [loading, setLoading] = useState(false);

  const { notifications, setNotifications, setUnreadCount } =
    useContext(NotificationContext);

  const fetchNotifications = useCallback(
    async (isActive = () => true) => {
      try {
        if (isActive()) {
          setLoading(true);
        }

        const [token, user] = await Promise.all([getToken(), getUser()]);

        const userId = user?.id_user ?? user?.idUser ?? user?.id;

        if (!token || !userId) {
          if (isActive()) {
            setNotifications([]);
            setUnreadCount(0);
          }

          return;
        }

        const json = await apiGet(
          `/user/notification/id_user=${encodeURIComponent(String(userId))}`,
        );

        if (
          json?.success === false ||
          (json?.message &&
            json.message !== "Success" &&
            !Array.isArray(json?.data))
        ) {
          throw new Error(json?.message || "Không thể tải thông báo");
        }

        const rawData = Array.isArray(json?.data) ? json.data : [];

        const sorted = [...rawData].sort(
          (a, b) => getTimestamp(b?.dateTime) - getTimestamp(a?.dateTime),
        );

        const mapped = sorted.map((item, index) => ({
          id: item.id_notify ?? `notification-${index}`,
          title: item.title,
          content: item.message,
          time: formatTime(item.dateTime),
          isRead: Number(item.status_id) === 1,
          type: item.type,
          idType: item.id_type,
          idUserNotify: item.id_user_notify,
        }));

        if (isActive()) {
          setNotifications(mapped);

          setUnreadCount(mapped.filter((item) => !item.isRead).length);
        }
      } catch (error) {

        if (isActive()) {
          showToast("error", getErrorMessage(error));
        }
      } finally {
        if (isActive()) {
          setLoading(false);
        }
      }
    },
    [setNotifications, setUnreadCount],
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;

      fetchNotifications(() => active);

      return () => {
        active = false;
      };
    }, [fetchNotifications]),
  );

  useEffect(() => {
    const unread = (notifications || []).filter((item) => !item.isRead).length;

    setUnreadCount(unread);
  }, [notifications, setUnreadCount]);

  const unreadCount = useMemo(
    () => (notifications || []).filter((item) => !item.isRead).length,
    [notifications],
  );

  const totalCount = (notifications || []).length;


  const handlePress = (item) => {
    // Cập nhật đúng thông báo được chọn.

    setNotifications((prev) =>
      (prev || []).map((notification) =>
        String(notification.id) === String(item.id)
          ? { ...notification, isRead: true }
          : notification,
      ),
    );

    navigation.navigate("NotificationDetail", {
      id_notify: item.id,
      id_user_notify: item.idUserNotify,
    });
  };


  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <Header navigation={navigation} unreadCount={unreadCount} />

      <View style={styles.content}>
        {loading && totalCount === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />

            <Text style={styles.loadingText}>Đang tải thông báo...</Text>
          </View>
        ) : (
          <>
            <SummaryCard total={totalCount} unread={unreadCount} />

            <SectionHeader total={totalCount} />

            <FlatList
              data={notifications || []}
              keyExtractor={(item, index) => String(item.id ?? index)}
              renderItem={({ item }) => (
                <NotificationItem item={item} onPress={handlePress} />
              )}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[
                styles.listContent,
                totalCount === 0 && styles.emptyListContent,
              ]}
              refreshControl={
                <RefreshControl
                  refreshing={loading}
                  onRefresh={() => fetchNotifications()}
                  colors={[COLORS.primary]}
                  tintColor={COLORS.primary}
                />
              }
              ListEmptyComponent={<EmptyNotifications />}
            />
          </>
        )}
      </View>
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
    minHeight: 72,
    paddingHorizontal: 17,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  headerInfo: {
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
    color: COLORS.muted,
    marginTop: 3,
  },

  headerBadge: {
    height: 36,
    minWidth: 43,
    paddingHorizontal: 10,
    borderRadius: 11,
    backgroundColor: COLORS.primaryLight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },

  headerBadgeText: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.primary,
  },

  // CONTENT

  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 14,
  },

  // SUMMARY

  summaryCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 20,

    shadowColor: "#172033",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.035,
    shadowRadius: 6,
    elevation: 2,
  },

  summaryItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  summaryInfo: {
    flex: 1,
  },

  summaryIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  unreadSummaryIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.greenLight,
    alignItems: "center",
    justifyContent: "center",
  },

  summaryValue: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "800",
  },

  summaryLabel: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 3,
    fontWeight: "500",
  },

  summaryDivider: {
    width: 1,
    height: 36,
    backgroundColor: COLORS.border,
    marginHorizontal: 10,
  },

  // SECTION

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "800",
  },

  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },

  totalBadge: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  totalBadgeText: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: "700",
  },

  // LIST

  listContent: {
    paddingTop: 2,
    paddingBottom: 20,
  },

  // NOTIFICATION CARD

  notificationCard: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,

    shadowColor: "#172033",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.025,
    shadowRadius: 5,
    elevation: 1,
  },

  unreadCard: {
    backgroundColor: "#F8FAFF",
    borderColor: "#C7D8FF",
  },

  notificationIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 11,
  },

  notificationInfo: {
    flex: 1,
  },

  notificationTitleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },

  notificationTitle: {
    flex: 1,
    color: COLORS.secondary,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 19,
    marginRight: 7,
  },

  unreadTitle: {
    color: COLORS.text,
    fontWeight: "800",
  },

  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginTop: 5,
  },

  notificationContent: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 6,
  },

  notificationFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 11,
    gap: 7,
  },

  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  notificationTime: {
    fontSize: 10,
    color: COLORS.muted,
  },

  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
  },

  typeBadgeText: {
    fontSize: 9,
    fontWeight: "800",
  },

  // LOADING

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    color: COLORS.secondary,
    fontSize: 13,
    marginTop: 12,
  },

  // EMPTY

  emptyListContent: {
    flexGrow: 1,
    paddingBottom: 10,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
    paddingVertical: 30,
  },

  emptyIcon: {
    width: 86,
    height: 86,
    borderRadius: 25,
    backgroundColor: "#E9EEF5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "800",
  },

  emptyDescription: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 7,
  },
});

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

// COLORS
const COLORS = {
  primary: "#F97316",
  primaryDark: "#EA580C",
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

  yellow: "#D97706",
  yellowLight: "#FFFBEB",

  red: "#EF4444",
  redLight: "#FEF2F2",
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

  const pad = (n) => String(n).padStart(2, "0");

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

    return value;
  }

  return "";
};

// ICON AND COLOR BY TYPE
const getNotificationConfig = (type) => {
  switch (normalizeStatus(type)) {
    case "ACCEPTED_REQUEST":
      return {
        icon: "checkmark-circle-outline",
        color: COLORS.green,
        background: COLORS.greenLight,
        label: "Đơn hàng được tiếp nhận",
      };

    case "REQUEST_CREATED":
      return {
        icon: "briefcase-outline",
        color: COLORS.primary,
        background: COLORS.primaryLight,
        label: "Yêu cầu mới",
      };

    case "PAYMENT_SUCCESS":
      return {
        icon: "card-outline",
        color: "#2563EB",
        background: "#EFF6FF",
        label: "Thanh toán",
      };

    case "REQUEST_CANCEL":
    case "CANCELLED":
      return {
        icon: "close-circle-outline",
        color: COLORS.red,
        background: COLORS.redLight,
        label: "Đơn hàng đã hủy",
      };

    case "COMPLETED":
      return {
        icon: "checkmark-done-circle-outline",
        color: COLORS.green,
        background: COLORS.greenLight,
        label: "Hoàn thành",
      };

    default:
      return {
        icon: "notifications-outline",
        color: COLORS.primary,
        background: COLORS.primaryLight,
        label: "Thông báo hệ thống",
      };
  }
};

// STATUS COMPONENT
function ReadStatus({ isRead, nameStatus }) {
  const status = normalizeStatus(nameStatus);

  const isUnread = status === "UNREAD";

  const color = isRead
    ? COLORS.green
    : isUnread
      ? COLORS.yellow
      : COLORS.secondary;

  const background = isRead
    ? COLORS.greenLight
    : isUnread
      ? COLORS.yellowLight
      : "#F1F5F9";

  const label = isRead ? "Đã đọc" : isUnread ? "Chưa đọc" : "Chưa xác định";

  return (
    <View style={[styles.statusBadge, { backgroundColor: background }]}>
      <View style={[styles.statusDot, { backgroundColor: color }]} />

      <Text style={[styles.statusText, { color }]}>{label}</Text>
    </View>
  );
}

// LOADING
function LoadingState() {
  return (
    <View style={styles.stateContainer}>
      <View style={styles.stateIcon}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>

      <Text style={styles.stateTitle}>Đang tải thông báo</Text>

      <Text style={styles.stateDescription}>
        Vui lòng chờ trong giây lát...
      </Text>
    </View>
  );
}

// ERROR
function ErrorState({ onRetry }) {
  return (
    <View style={styles.stateContainer}>
      <View style={styles.errorIcon}>
        <Ionicons
          name="notifications-off-outline"
          size={38}
          color={COLORS.muted}
        />
      </View>

      <Text style={styles.stateTitle}>Không có dữ liệu thông báo</Text>

      <Text style={styles.stateDescription}>
        Không thể tải nội dung thông báo. Vui lòng thử lại.
      </Text>

      <TouchableOpacity
        style={styles.retryButton}
        onPress={onRetry}
        activeOpacity={0.8}
      >
        <Ionicons name="refresh-outline" size={17} color={COLORS.white} />

        <Text style={styles.retryText}>Thử lại</Text>
      </TouchableOpacity>
    </View>
  );
}

// MAIN SCREEN
export default function NotificationDetailScreen({ route, navigation }) {
  const id_notify = route?.params?.id_notify;
  const id_user_notify = route?.params?.id_user_notify;

  const { setNotifications, setUnreadCount } = useContext(NotificationContext);

  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(true);

  // UPDATE READ STATUS IN CONTEXT
  const updateReadStatus = useCallback(
    (detail) => {
      if (!detail?.isRead) return;

      setNotifications((prev) => {
        if (!Array.isArray(prev)) return [];

        return prev.map((item) => {
          const itemId = item.id_user_notify ?? item.idUserNotify;

          if (
            itemId == null ||
            String(itemId) !== String(detail.idUserNotify)
          ) {
            return item;
          }

          return {
            ...item,

            isRead: true,

            statusId: detail.statusId,
            status_id: detail.statusId,

            nameStatus: "READ",
            name_status: "READ",
          };
        });
      });
    },
    [setNotifications],
  );

  // UPDATE UNREAD COUNT
  useEffect(() => {
    if (!Array.isArray) return;

    // Context sẽ tự đồng bộ lại số lượng khi danh sách thay đổi.
    // Trạng thái chỉ được cập nhật sau khi Backend xác nhận.
  }, []);

  // FETCH DETAIL
  const fetchDetail = useCallback(async () => {
    try {
      setLoading(true);
      setNotification(null);

      if (id_notify == null || id_user_notify == null) {
        throw new Error("Thiếu mã thông báo để xem chi tiết.");
      }

      // BACKEND TỰ ĐỘNG CẬP NHẬT READ
      const response = await apiGet(
        `/user/notification/?id_user_notifi=${encodeURIComponent(
          String(id_user_notify),
        )}&id_notify=${encodeURIComponent(String(id_notify))}`,
      );

      if (response?.message !== "Success" || !response?.data) {
        throw new Error(
          response?.message || "Không lấy được chi tiết thông báo.",
        );
      }

      const n = response.data;

      const nameStatus = normalizeStatus(n.name_status ?? n.nameStatus);

      const statusId = n.status_id ?? n.statusId;

      const userNotificationId =
        n.id_user_notify ?? n.idUserNotify ?? id_user_notify;

      const notificationId = n.id_notify ?? id_notify;

      const detail = {
        id: notificationId,
        id_notify: notificationId,

        idUserNotify: userNotificationId,
        id_user_notify: userNotificationId,

        title: n.title || "Thông báo",
        content: n.message || "",
        time: formatTime(n.dateTime),

        isRead: nameStatus === "READ",

        statusId,
        status_id: statusId,

        nameStatus,
        name_status: nameStatus,

        type: n.type,

        idType: n.id_type,
        id_type: n.id_type,

        dateTime: n.dateTime,
        createdAt: n.created_at,
        updatedAt: n.updated_at,
      };

      setNotification(detail);

      // Chỉ cập nhật Context khi Backend xác nhận READ.
      updateReadStatus(detail);
    } catch (error) {

      setNotification(null);

      showToast(
        "error",
        error?.response?.status === 401
          ? "Phiên đăng nhập đã hết hạn"
          : error?.response?.data?.message ||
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

  // VIEW REQUEST
  const handleViewRequest = useCallback(() => {
    if (notification?.idType == null) {
      showToast("error", "Không tìm thấy mã yêu cầu sửa chữa");

      return;
    }

    navigation.navigate("RequestDetail", {
      id_request: notification.idType,
    });
  }, [notification, navigation]);

  const config = getNotificationConfig(notification?.type);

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
          <Text style={styles.headerTitle}>Chi tiết thông báo</Text>

          <Text style={styles.headerSubtitle}>
            Nội dung và trạng thái thông báo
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
      <View style={styles.body}>
        {loading ? (
          <LoadingState />
        ) : !notification ? (
          <ErrorState onRetry={fetchDetail} />
        ) : (
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.card}>

              <View style={styles.typeRow}>
                <View
                  style={[
                    styles.typeIcon,
                    { backgroundColor: config.background },
                  ]}
                >
                  <Ionicons name={config.icon} size={28} color={config.color} />
                </View>

                <View style={styles.typeInfo}>
                  <Text style={styles.typeLabel}>{config.label}</Text>

                  <Text style={styles.typeDescription}>
                    KINGTECH NOTIFICATION
                  </Text>
                </View>
              </View>

              <Text style={styles.title}>{notification.title}</Text>

              <View style={styles.metaRow}>
                <ReadStatus
                  isRead={notification.isRead}
                  nameStatus={notification.nameStatus}
                />

                <View style={styles.timeBadge}>
                  <Ionicons
                    name="time-outline"
                    size={14}
                    color={COLORS.secondary}
                  />

                  <Text style={styles.timeText}>
                    {notification.time || "Không có thời gian"}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.messageSection}>
                <View style={styles.sectionHeading}>
                  <View style={styles.sectionIndicator} />

                  <Text style={styles.sectionTitle}>Nội dung thông báo</Text>
                </View>

                <Text style={styles.message}>
                  {notification.content || "Không có nội dung"}
                </Text>
              </View>

              {notification.type === "ACCEPTED_REQUEST" &&
                notification.idType != null && (
                  <View style={styles.relatedSection}>
                    <View style={styles.relatedHeader}>
                      <Ionicons
                        name="information-circle-outline"
                        size={19}
                        color={COLORS.primary}
                      />

                      <Text style={styles.relatedTitle}>
                        Thông tin liên quan
                      </Text>
                    </View>

                    <View style={styles.requestInfo}>
                      <View style={styles.requestIcon}>
                        <Ionicons
                          name="briefcase-outline"
                          size={21}
                          color={COLORS.primary}
                        />
                      </View>

                      <View style={styles.requestContent}>
                        <Text style={styles.requestLabel}>
                          Mã yêu cầu sửa chữa
                        </Text>

                        <Text style={styles.requestId}>
                          #{notification.idType}
                        </Text>
                      </View>
                    </View>

                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={handleViewRequest}
                      activeOpacity={0.85}
                    >
                      <Ionicons
                        name="document-text-outline"
                        size={19}
                        color={COLORS.white}
                      />

                      <Text style={styles.actionText}>Xem đơn sửa chữa</Text>

                      <Ionicons
                        name="arrow-forward"
                        size={18}
                        color={COLORS.white}
                      />
                    </TouchableOpacity>
                  </View>
                )}
            </View>

            <View style={styles.footer}>
              <Ionicons
                name="shield-checkmark-outline"
                size={16}
                color={COLORS.muted}
              />

              <Text style={styles.footerText}>
                Thông báo được cung cấp bởi hệ thống KingTech
              </Text>
            </View>
          </ScrollView>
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

  // BODY
  body: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 30,
  },

  // CARD
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,

    shadowColor: "#172033",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },

  // TYPE
  typeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },

  typeIcon: {
    width: 54,
    height: 54,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  typeInfo: {
    flex: 1,
    marginLeft: 13,
  },

  typeLabel: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
  },

  typeDescription: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    color: COLORS.muted,
    marginTop: 5,
  },

  // TITLE
  title: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.text,
    lineHeight: 27,
  },

  // META
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 9,
    marginTop: 14,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
    gap: 6,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  statusText: {
    fontSize: 11,
    fontWeight: "700",
  },

  timeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
    gap: 5,
  },

  timeText: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: "500",
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 20,
  },

  // MESSAGE
  messageSection: {
    marginBottom: 4,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  sectionIndicator: {
    width: 4,
    height: 17,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
    marginRight: 9,
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
  },

  message: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 24,
  },

  // RELATED REQUEST
  relatedSection: {
    marginTop: 23,
    paddingTop: 17,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  relatedHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 13,
  },

  relatedTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
  },

  requestInfo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    padding: 12,
  },

  requestIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  requestContent: {
    flex: 1,
    marginLeft: 11,
  },

  requestLabel: {
    fontSize: 11,
    color: COLORS.secondary,
  },

  requestId: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 4,
  },

  // ACTION BUTTON
  actionButton: {
    height: 49,
    backgroundColor: COLORS.primary,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    marginTop: 13,
    gap: 9,
  },

  actionText: {
    flex: 1,
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
  },

  // FOOTER
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 17,
  },

  footerText: {
    fontSize: 10,
    color: COLORS.muted,
  },

  // LOADING / ERROR
  stateContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },

  stateIcon: {
    width: 75,
    height: 75,
    borderRadius: 25,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  errorIcon: {
    width: 82,
    height: 82,
    borderRadius: 26,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },

  stateTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 17,
    textAlign: "center",
  },

  stateDescription: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 7,
    lineHeight: 19,
    textAlign: "center",
  },

  retryButton: {
    height: 45,
    paddingHorizontal: 22,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 20,
  },

  retryText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
  },
});

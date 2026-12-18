import React, { useState, useCallback, useContext, useMemo } from "react";

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  StatusBar,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

import { apiGet, getUser } from "../../../utils/api";
import { showToast } from "../../../utils/showToast";

import { NotificationContext } from "../../../Contexts/NotificationProvider ";

import NotificationHeader from "../../../Components/Technician/NotificationTech/NotificationHeader";
import NotificationItem from "../../../Components/Technician/NotificationTech/NotificationItem";
import NotificationEmpty from "../../../Components/Technician/NotificationTech/NotificationEmpty";
import NotificationLoading from "../../../Components/Technician/NotificationTech/NotificationLoading";

import {
  formatTime,
  parseDateTime,
} from "../../../Components/Technician/NotificationTech/notificationUtils";

const COLORS = {
  primary: "#FF6600",
  primaryLight: "#FFF1E7",
  background: "#F5F7FB",
  white: "#FFFFFF",
  text: "#172033",
  secondary: "#64748B",
  border: "#E9EEF5",
};

const normalizeStatus = (status) =>
  String(status ?? "")
    .trim()
    .toUpperCase();

const mapNotification = (n) => {
  const nameStatus = normalizeStatus(n.name_status ?? n.nameStatus);

  return {
    id: n.id_notify,
    id_notify: n.id_notify,

    idUserNotify: n.id_user_notify,
    id_user_notify: n.id_user_notify,

    title: n.title || "Thông báo",
    content: n.message || "",
    time: formatTime(n.dateTime),

    isRead: nameStatus === "READ",
    statusId: n.status_id,
    status_id: n.status_id,
    nameStatus,
    name_status: nameStatus,

    type: n.type,
    idType: n.id_type,
    id_type: n.id_type,

    dateTime: n.dateTime,
    createdAt: n.created_at,
    updatedAt: n.updated_at,
  };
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

export default function NotificationTechScreen({ navigation }) {
  const [loading, setLoading] = useState(false);

  const { notifications, setNotifications, setUnreadCount } =
    useContext(NotificationContext);

  const notificationList = Array.isArray(notifications) ? notifications : [];

  const unreadCount = useMemo(
    () =>
      notificationList.filter((item) => {
        const status = normalizeStatus(item.name_status ?? item.nameStatus);

        return status ? status === "UNREAD" : item.isRead !== true;
      }).length,
    [notificationList],
  );

  const readCount = notificationList.length - unreadCount;

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);

      const user = await getUser();

      if (!user) {
        showToast("error", "Vui lòng đăng nhập lại");
        return;
      }

      const userId = user?.id_user ?? user?.idUser ?? user?.id;

      if (!userId) {
        showToast("error", "Không tìm thấy thông tin người dùng");
        return;
      }

      const json = await apiGet(
        `/user/notification/id_user=${encodeURIComponent(String(userId))}`,
      );

      if (!Array.isArray(json?.data)) {
        throw new Error(json?.message || "Không thể lấy danh sách thông báo");
      }

      const sorted = [...json.data].sort(
        (a, b) => parseDateTime(b.dateTime) - parseDateTime(a.dateTime),
      );

      const mapped = sorted.map(mapNotification);

      const unread = mapped.filter(
        (item) => item.nameStatus === "UNREAD",
      ).length;

      setNotifications(mapped);
      setUnreadCount(unread);
    } catch (error) {

      showToast("error", getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [setNotifications, setUnreadCount]);

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();
    }, [fetchNotifications]),
  );

  const handlePress = useCallback(
    (item) => {
      const idNotify = item.id_notify ?? item.id;

      const idUserNotify = item.id_user_notify ?? item.idUserNotify;

      if (!idNotify || !idUserNotify) {
        showToast("error", "Không tìm thấy thông tin thông báo");
        return;
      }

      navigation.navigate("NotificationTechDetail", {
        notification: {
          ...item,
          id: idNotify,
          id_notify: idNotify,
          idUserNotify,
          id_user_notify: idUserNotify,
          orderId: item.idType ?? item.id_type,
        },
      });
    },
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }) => {
      const status = normalizeStatus(item.name_status ?? item.nameStatus);

      const isRead = status ? status === "READ" : item.isRead === true;

      return (
        <NotificationItem
          item={{
            ...item,
            isRead,
          }}
          onPress={handlePress}
        />
      );
    },
    [handlePress],
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <NotificationHeader unreadCount={unreadCount} />

      <View style={styles.content}>

        <View style={styles.summary}>
          <View style={styles.summaryItem}>
            <View style={styles.summaryIcon}>
              <Text style={styles.summaryIconText}>T</Text>
            </View>

            <View>
              <Text style={styles.summaryValue}>{notificationList.length}</Text>
              <Text style={styles.summaryLabel}>Tổng thông báo</Text>
            </View>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryItem}>
            <View style={styles.unreadIcon}>
              <View style={styles.unreadDot} />
            </View>

            <View>
              <Text style={styles.summaryValue}>{unreadCount}</Text>
              <Text style={styles.summaryLabel}>Chưa đọc</Text>
            </View>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryItem}>
            <View style={styles.readIcon}>
              <Text style={styles.readCheck}>✓</Text>
            </View>

            <View>
              <Text style={styles.summaryValue}>{readCount}</Text>
              <Text style={styles.summaryLabel}>Đã đọc</Text>
            </View>
          </View>
        </View>

        <View style={styles.listHeader}>
          <View>
            <Text style={styles.listTitle}>Danh sách thông báo</Text>

            <Text style={styles.listSubtitle}>
              Cập nhật hoạt động và công việc mới nhất
            </Text>
          </View>

          {unreadCount > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{unreadCount} mới</Text>
            </View>
          )}
        </View>

        {loading && notificationList.length === 0 ? (
          <NotificationLoading />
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
            contentContainerStyle={[
              styles.listContent,
              notificationList.length === 0 && styles.emptyList,
            ]}
            refreshControl={
              <RefreshControl
                refreshing={loading}
                onRefresh={fetchNotifications}
                colors={[COLORS.primary]}
                tintColor={COLORS.primary}
              />
            }
            ListEmptyComponent={<NotificationEmpty />}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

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
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 23,
  },

  summaryItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },

  summaryDivider: {
    width: 1,
    height: 34,
    backgroundColor: COLORS.border,
  },

  summaryIcon: {
    width: 33,
    height: 33,
    borderRadius: 11,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  summaryIconText: {
    fontSize: 16,
    fontWeight: "900",
    color: COLORS.primary,
  },

  unreadIcon: {
    width: 33,
    height: 33,
    borderRadius: 11,
    backgroundColor: "#FFF7ED",
    alignItems: "center",
    justifyContent: "center",
  },

  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },

  readIcon: {
    width: 33,
    height: 33,
    borderRadius: 11,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },

  readCheck: {
    color: "#059669",
    fontSize: 17,
    fontWeight: "900",
  },

  summaryValue: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
  },

  summaryLabel: {
    fontSize: 9,
    color: COLORS.secondary,
    marginTop: 2,
    fontWeight: "600",
  },

  // LIST HEADER

  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },

  listTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.text,
  },

  listSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 4,
  },

  countBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
  },

  countText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "800",
  },

  // LIST

  listContent: {
    paddingBottom: 110,
  },

  emptyList: {
    flexGrow: 1,
    justifyContent: "center",
  },
});

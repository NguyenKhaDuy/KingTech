import React, { useMemo } from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";

import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

import avatarDefault from "../../../../assets/avatar_default.jpg";

const COLORS = {
  primary: "#FF6600",
  primaryLight: "#FFF1E7",
  text: "#172033",
  secondary: "#64748B",
  muted: "#94A3B8",
  white: "#FFFFFF",
  border: "#E9EEF5",
  background: "#F5F7FB",
  green: "#16A36A",
};

export default function HomeHeader({
  name,
  avatar,
  refreshingLocation,
  currentCoordinates,
  onNotification,
  onRefreshLocation,
}) {
  const avatarSource = useMemo(() => {
    if (!avatar) return avatarDefault;

    if (
      typeof avatar === "string" &&
      (avatar.startsWith("http://") ||
        avatar.startsWith("https://") ||
        avatar.startsWith("data:image"))
    ) {
      return { uri: avatar };
    }

    return {
      uri: `data:image/jpeg;base64,${avatar}`,
    };
  }, [avatar]);

  const hasCoordinates =
    Number.isFinite(currentCoordinates?.latitude) &&
    Number.isFinite(currentCoordinates?.longitude);

  return (
    <View style={styles.container}>
      <View style={styles.headerTop}>
        <View style={styles.welcomeContainer}>
          <View style={styles.greetingRow}>
            <Text style={styles.helloText}>Xin chào,</Text>

            <MaterialCommunityIcons
              name="hand-wave"
              size={18}
              color="#F59E0B"
            />
          </View>

          <Text style={styles.userName} numberOfLines={1}>
            {name || "Kỹ thuật viên"}
          </Text>

          <Text style={styles.subtitle}>
            Chúc bạn một ngày làm việc hiệu quả!
          </Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.notificationButton}
            onPress={onNotification}
            accessibilityRole="button"
            accessibilityLabel="Mở thông báo"
          >
            <Ionicons
              name="notifications-outline"
              size={23}
              color={COLORS.text}
            />

            <View style={styles.notificationDot} />
          </TouchableOpacity>

          <View style={styles.avatarWrapper}>
            <Image
              source={avatarSource}
              style={styles.avatar}
              resizeMode="cover"
            />

            <View style={styles.onlineIndicator} />
          </View>
        </View>
      </View>

      <View style={styles.locationCard}>
        <View style={styles.locationLeft}>
          <View style={styles.locationIcon}>
            <Ionicons name="location" size={20} color={COLORS.primary} />
          </View>

          <View style={styles.locationInfo}>
            <Text style={styles.locationTitle}>Vị trí làm việc</Text>

            <Text style={styles.locationSubtitle} numberOfLines={1}>
              {refreshingLocation
                ? "Đang cập nhật vị trí..."
                : hasCoordinates
                  ? `${currentCoordinates.latitude.toFixed(5)}, ${currentCoordinates.longitude.toFixed(5)}`
                  : "Chưa cập nhật vị trí GPS"}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.refreshButton,
            refreshingLocation && styles.refreshButtonDisabled,
          ]}
          onPress={onRefreshLocation}
          disabled={refreshingLocation}
          accessibilityRole="button"
          accessibilityLabel="Cập nhật vị trí GPS"
        >
          {refreshingLocation ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Ionicons name="refresh-outline" size={19} color={COLORS.primary} />
          )}

          <Text style={styles.refreshText}>
            {refreshingLocation ? "Đang cập nhật" : "Cập nhật"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.gpsStatus}>
        <View style={[styles.gpsDot, hasCoordinates && styles.gpsDotActive]} />

        <Text style={styles.gpsStatusText}>
          {refreshingLocation
            ? "Đang lấy tọa độ GPS"
            : hasCoordinates
              ? "Đã đồng bộ vị trí với hệ thống"
              : "Vui lòng cập nhật vị trí để nhận công việc"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  // HEADER TOP

  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  welcomeContainer: {
    flex: 1,
    minWidth: 0,
    paddingRight: 10,
  },

  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },

  helloText: {
    fontSize: 13,
    color: COLORS.secondary,
    fontWeight: "500",
  },

  userName: {
    fontSize: 23,
    color: COLORS.text,
    fontWeight: "900",
    letterSpacing: -0.5,
  },

  subtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 5,
  },

  // HEADER ACTIONS

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  notificationButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },

  notificationDot: {
    position: "absolute",
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EF4444",
    borderWidth: 1.5,
    borderColor: COLORS.white,
  },

  avatarWrapper: {
    position: "relative",
  },

  avatar: {
    width: 45,
    height: 45,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },

  onlineIndicator: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.green,
    borderWidth: 2,
    borderColor: COLORS.white,
  },

  // LOCATION

  locationCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    padding: 11,
    marginTop: 18,
  },

  locationLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
    marginRight: 8,
  },

  locationIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  locationInfo: {
    flex: 1,
    minWidth: 0,
  },

  locationTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.text,
  },

  locationSubtitle: {
    fontSize: 10,
    color: COLORS.secondary,
    marginTop: 4,
  },

  refreshButton: {
    minHeight: 36,
    paddingHorizontal: 11,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },

  refreshButtonDisabled: {
    opacity: 0.6,
  },

  refreshText: {
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.primary,
  },

  // GPS STATUS

  gpsStatus: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    paddingHorizontal: 3,
  },

  gpsDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.muted,
    marginRight: 7,
  },

  gpsDotActive: {
    backgroundColor: COLORS.green,
  },

  gpsStatusText: {
    fontSize: 10,
    color: COLORS.secondary,
    fontWeight: "500",
  },
});

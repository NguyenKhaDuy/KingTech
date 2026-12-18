import React from "react";
import { View, Text, StyleSheet } from "react-native";

import { Ionicons } from "@expo/vector-icons";

const COLORS = {
  primary: "#FF6600",
  text: "#172033",
  secondary: "#64748B",
  white: "#FFFFFF",
  border: "#E9EEF5",
};

export default function NotificationHeader({ unreadCount = 0 }) {
  return (
    <View style={styles.container}>
      <View style={styles.headerContent}>
        <View style={styles.titleGroup}>
          <Text style={styles.title}>Thông báo</Text>

          <Text style={styles.subtitle}>
            Theo dõi hoạt động và công việc của bạn
          </Text>
        </View>

        <View style={styles.iconContainer}>
          <Ionicons
            name="notifications-outline"
            size={23}
            color={COLORS.primary}
          />

          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {unreadCount > 99 ? "99+" : unreadCount}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
    paddingTop: 13,
    paddingBottom: 17,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  titleGroup: {
    flex: 1,
  },

  title: {
    fontSize: 22,
    fontWeight: "900",
    color: COLORS.text,
    letterSpacing: -0.5,
  },

  subtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 5,
  },

  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#FFF4EB",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
  },

  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 10,
    backgroundColor: "#EF4444",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: COLORS.white,
  },

  badgeText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: "900",
  },
});

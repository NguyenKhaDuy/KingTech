import React from "react";

import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { getNotificationIcon, getNotificationColor } from "./notificationUtils";

const COLORS = {
  primary: "#FF6600",
  text: "#172033",
  secondary: "#64748B",
  muted: "#94A3B8",
  white: "#FFFFFF",
  border: "#E9EEF5",
};

const NotificationItem = ({ item, onPress }) => {
  const color = getNotificationColor(item.type);
  const icon = getNotificationIcon(item.type);

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onPress(item)}
      style={[styles.container, !item.isRead && styles.unreadContainer]}
    >

      <View style={[styles.iconBox, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon} size={23} color={color} />
      </View>

      <View style={styles.contentContainer}>
        <View style={styles.titleRow}>
          <Text
            style={[styles.title, !item.isRead && styles.unreadTitle]}
            numberOfLines={2}
          >
            {item.title}
          </Text>

          {!item.isRead && (
            <View style={styles.newBadge}>
              <Text style={styles.newText}>MỚI</Text>
            </View>
          )}
        </View>

        <Text style={styles.description} numberOfLines={3}>
          {item.content}
        </Text>

        <View style={styles.footer}>
          <View style={styles.timeContainer}>
            <Ionicons name="time-outline" size={13} color={COLORS.muted} />

            <Text style={styles.time}>{item.time || "Vừa cập nhật"}</Text>
          </View>

          <View style={styles.detailContainer}>
            <Text style={styles.detailText}>Chi tiết</Text>

            <Ionicons name="chevron-forward" size={14} color={COLORS.primary} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default React.memo(NotificationItem);

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: COLORS.white,
    padding: 14,
    borderRadius: 17,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,

    shadowColor: "#172033",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.035,
    shadowRadius: 7,
    elevation: 2,
  },

  unreadContainer: {
    borderColor: "#FFD7BD",
    backgroundColor: "#FFFCFA",
  },

  iconBox: {
    width: 45,
    height: 45,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  contentContainer: {
    flex: 1,
    minWidth: 0,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 6,
  },

  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
    lineHeight: 20,
  },

  unreadTitle: {
    fontWeight: "900",
  },

  newBadge: {
    backgroundColor: "#FFF0E6",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },

  newText: {
    color: COLORS.primary,
    fontSize: 8,
    fontWeight: "900",
  },

  description: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 6,
  },

  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F1F4F8",
  },

  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  time: {
    fontSize: 10,
    color: COLORS.muted,
    fontWeight: "500",
  },

  detailContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },

  detailText: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: "800",
  },
});

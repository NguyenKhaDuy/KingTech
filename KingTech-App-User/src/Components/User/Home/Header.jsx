import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
export default function Header({ unreadCount, navigation }) {
  return (
    <View style={styles.header}>
      <View style={styles.brandIcon}>
        <Ionicons name="construct-outline" size={26} color="#F97316" />
      </View>
      <View style={styles.brand}>
        <Text style={styles.title}>
          King<Text style={{ color: "#F97316" }}>Tech</Text>
        </Text>
        <Text style={styles.subtitle}>HOME SERVICE PLATFORM</Text>
      </View>
      <TouchableOpacity
        style={styles.notification}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel={`Thông báo, ${unreadCount || 0} chưa đọc`}
        onPress={() => navigation?.navigate("NotificationScreen")}
      >
        <Ionicons name="notifications-outline" size={25} color="#475569" />
        {unreadCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {unreadCount > 9 ? "9+" : unreadCount}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}
const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  brandIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#FFF7ED",
    alignItems: "center",
    justifyContent: "center",
  },
  brand: { flex: 1, minWidth: 0 },
  title: {
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.8,
    color: "#0F172A",
  },
  subtitle: {
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 0.7,
    color: "#64748B",
    marginTop: 3,
  },
  notification: {
    width: 46,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -5,
    right: -5,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#DC2626",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    paddingHorizontal: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontSize: 10, fontWeight: "800", color: "#FFFFFF" },
});

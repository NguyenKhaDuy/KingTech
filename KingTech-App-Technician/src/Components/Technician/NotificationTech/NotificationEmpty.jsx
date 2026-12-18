import React from "react";

import { View, Text, StyleSheet } from "react-native";

import { Ionicons } from "@expo/vector-icons";

export default function NotificationEmpty() {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Ionicons name="notifications-off-outline" size={38} color="#FF6600" />
      </View>

      <Text style={styles.title}>Chưa có thông báo</Text>

      <Text style={styles.description}>
        Các thông báo về công việc, lịch làm việc và hoạt động của bạn sẽ hiển
        thị tại đây.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 35,
    paddingVertical: 30,
  },

  iconContainer: {
    width: 78,
    height: 78,
    borderRadius: 25,
    backgroundColor: "#FFF1E7",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 17,
  },

  title: {
    fontSize: 17,
    fontWeight: "900",
    color: "#172033",
  },

  description: {
    fontSize: 12,
    lineHeight: 20,
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 8,
  },
});

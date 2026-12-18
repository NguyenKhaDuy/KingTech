import React from "react";

import { View, Text, StyleSheet, ActivityIndicator } from "react-native";

export default function NotificationLoading() {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#FF6600" />

      <Text style={styles.text}>Đang tải thông báo...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },

  text: {
    marginTop: 12,
    color: "#64748B",
    fontSize: 13,
    fontWeight: "600",
  },
});

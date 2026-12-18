import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { styles } from "./skillStyles";

export default function SkillLoadingOverlay({ visible, loading }) {
  if (!visible) return null;

  return (
    <View style={styles.loadingOverlay} pointerEvents="auto">
      <View style={styles.loadingBox}>
        <ActivityIndicator size="large" color="#F97316" />
        <Text style={styles.loadingTitle}>
          {loading ? "Đang cập nhật" : "Đang tải dữ liệu"}
        </Text>
        <Text style={styles.loadingText}>
          Vui lòng chờ trong giây lát...
        </Text>
      </View>
    </View>
  );
}

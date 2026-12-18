import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, styles } from "./locationStyles";

export default function LocationStats({ total = 0 }) {
  return (
    <View style={styles.statsCard}>
      <View style={styles.statsIcon}>
        <Ionicons name="map-outline" size={24} color={COLORS.primary} />
      </View>

      <View style={styles.statsInfo}>
        <Text style={styles.statsLabel}>Tổng khu vực đã đăng ký</Text>
        <View style={styles.statsNumberRow}>
          <Text style={styles.statsNumber}>{total}</Text>
          <Text style={styles.statsUnit}>khu vực</Text>
        </View>
      </View>

      <View style={styles.statsStatus}>
        <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
        <Text style={styles.statsStatusText}>Đang hoạt động</Text>
      </View>
    </View>
  );
}

import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./serviceStyles";

export default function ServiceStatsCard({ count = 0 }) {
  return (
    <View style={styles.statsCard}>
      <View style={styles.statsIcon}>
        <Ionicons name="briefcase-outline" size={24} color="#F97316" />
      </View>

      <View style={styles.statsInfo}>
        <Text style={styles.statsLabel}>Dịch vụ đang đăng ký</Text>
        <View style={styles.statsValueRow}>
          <Text style={styles.statsValue}>{count}</Text>
          <Text style={styles.statsUnit}>dịch vụ</Text>
        </View>
      </View>

      <View style={styles.statsStatus}>
        <Ionicons name="checkmark-circle" size={16} color="#16A34A" />
        <Text style={styles.statsStatusText}>Đang hoạt động</Text>
      </View>
    </View>
  );
}

import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./skillStyles";

export default function SkillStatsCard({ total = 0 }) {
  return (
    <View style={styles.statsCard}>
      <View style={styles.statsIcon}>
        <Ionicons name="ribbon-outline" size={25} color="#F97316" />
      </View>

      <View style={styles.statsTextWrap}>
        <Text style={styles.statsLabel}>Kỹ năng đang đăng ký</Text>
        <View style={styles.statsValueRow}>
          <Text style={styles.statsValue}>{total}</Text>
          <Text style={styles.statsUnit}>kỹ năng</Text>
        </View>
      </View>

      <View style={styles.statsStatus}>
        <Ionicons name="checkmark-circle" size={17} color="#16A34A" />
        <Text style={styles.statsStatusText}>Đang hoạt động</Text>
      </View>
    </View>
  );
}

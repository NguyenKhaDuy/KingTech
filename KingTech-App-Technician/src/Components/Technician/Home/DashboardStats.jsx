import React from "react";
import { View, Text } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const STAT_CONFIG = [
  {
    id: "today",
    label: "Hôm nay",
    icon: "calendar-check",
    color: "#FF6B00",
    background: "#FFF0E5",
  },
  {
    id: "processing",
    label: "Đang làm",
    icon: "tools",
    color: "#2878E8",
    background: "#EAF2FF",
  },
  {
    id: "completed",
    label: "Hoàn thành",
    icon: "check-circle",
    color: "#16A36A",
    background: "#E7F8EF",
  },
];

export default function DashboardStats({ dashboardStats, styles }) {
  return (
    <View>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleContainer}>
          <Text style={styles.sectionTitle}>Tổng quan công việc</Text>

          <Text style={styles.sectionSubtitle}>Theo dõi tiến độ của bạn</Text>
        </View>

        <View style={styles.todayBadge}>
          <MaterialCommunityIcons
            name="calendar-today"
            size={14}
            color="#FF6B00"
          />

          <Text style={styles.todayText}>Hôm nay</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        {STAT_CONFIG.map((item) => (
          <View key={item.id} style={styles.statCard}>
            <View
              style={[styles.statIcon, { backgroundColor: item.background }]}
            >
              <MaterialCommunityIcons
                name={item.icon}
                size={21}
                color={item.color}
              />
            </View>

            <Text style={styles.statNumber}>
              {String(dashboardStats[item.id] || 0).padStart(2, "0")}
            </Text>

            <Text style={styles.statLabel} numberOfLines={1}>
              {item.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

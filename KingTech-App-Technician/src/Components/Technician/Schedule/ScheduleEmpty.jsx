import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { COLORS } from "./scheduleUtils";
import styles from "./scheduleStyles";

export default function ScheduleEmpty() {
  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Ionicons name="calendar-outline" size={43} color={COLORS.primary} />
      </View>

      <Text style={styles.emptyTitle}>Chưa có lịch làm việc</Text>

      <Text style={styles.emptyDescription}>
        Bạn chưa đăng ký lịch làm việc cho ngày này. Nhấn nút Thêm lịch ở góc
        dưới để tạo lịch mới.
      </Text>
    </View>
  );
}

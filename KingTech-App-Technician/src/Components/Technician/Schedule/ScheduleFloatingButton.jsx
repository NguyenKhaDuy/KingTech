import React from "react";
import { TouchableOpacity, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { COLORS } from "./scheduleUtils";
import styles from "./scheduleStyles";

export default function ScheduleFloatingButton({ bottom, onPress }) {
  return (
    <TouchableOpacity
      style={[
        styles.floatingButton,
        {
          bottom,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <Ionicons name="add" size={23} color="#FFFFFF" />

      <Text style={styles.floatingButtonText}>Thêm lịch</Text>
    </TouchableOpacity>
  );
}

import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { COLORS, formatDisplayDate, getStatus } from "./scheduleUtils";
import styles from "./scheduleStyles";

export default function ScheduleCard({ item, index, onEdit, onDelete }) {
  const status = getStatus(item.status_code);

  return (
    <View style={styles.scheduleCard}>
      <View style={styles.scheduleTop}>
        <View style={styles.scheduleIcon}>
          <Ionicons name="time-outline" size={23} color={COLORS.primary} />
        </View>

        <View style={styles.scheduleInfo}>
          <Text style={styles.scheduleTitle}>Ca làm việc {index + 1}</Text>
          <Text style={styles.scheduleDate}>
            {formatDisplayDate(item.date)}
          </Text>
        </View>

        <View
          style={[styles.statusBadge, { backgroundColor: status.background }]}
        >
          <Text style={[styles.statusText, { color: status.color }]}>
            {status.label}
          </Text>
        </View>
      </View>

      <View style={styles.timeBox}>
        <View style={styles.timeItem}>
          <Text style={styles.timeLabel}>BẮT ĐẦU</Text>
          <Text style={styles.timeValue}>{item.time_start?.slice(0, 5)}</Text>
        </View>

        <View style={styles.timeArrow}>
          <Ionicons name="arrow-forward" size={18} color={COLORS.subText} />
        </View>

        <View style={styles.timeItem}>
          <Text style={styles.timeLabel}>KẾT THÚC</Text>
          <Text style={styles.timeValue}>{item.time_end?.slice(0, 5)}</Text>
        </View>
      </View>

      <View style={styles.cardDivider} />

      <View style={styles.cardFooter}>
        <Text style={styles.scheduleId}>Mã lịch: #{item.idSchedule}</Text>

        <View style={styles.actions}>
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.editButton}
            onPress={() => onEdit(item)}
          >
            <Ionicons name="create-outline" size={16} color={COLORS.primary} />
            <Text style={styles.editText}>Sửa</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.deleteButton}
            onPress={() => onDelete(item)}
          >
            <Ionicons name="trash-outline" size={16} color={COLORS.red} />
            <Text style={styles.deleteText}>Xóa</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

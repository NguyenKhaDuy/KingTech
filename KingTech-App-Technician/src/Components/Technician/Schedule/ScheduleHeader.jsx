import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import {
  COLORS,
  formatDate,
  formatDisplayDate,
  getDayName,
} from "./scheduleUtils";
import styles from "./scheduleStyles";

export default function ScheduleHeader({
  totalSchedules,
  todaySchedules,
  totalWorkingHours,
  selectedDate,
  filteredCount,
  onOpenDatePicker,
}) {
  return (
    <View>
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <View
            style={[styles.statIcon, { backgroundColor: COLORS.primaryLight }]}
          >
            <Ionicons name="calendar" size={19} color={COLORS.primary} />
          </View>
          <Text style={styles.statNumber}>{totalSchedules}</Text>
          <Text style={styles.statLabel}>Tổng lịch</Text>
        </View>

        <View style={styles.statCard}>
          <View
            style={[styles.statIcon, { backgroundColor: COLORS.greenLight }]}
          >
            <Ionicons name="today-outline" size={19} color={COLORS.green} />
          </View>
          <Text style={styles.statNumber}>{todaySchedules}</Text>
          <Text style={styles.statLabel}>Lịch hôm nay</Text>
        </View>

        <View style={styles.statCard}>
          <View
            style={[styles.statIcon, { backgroundColor: COLORS.blueLight }]}
          >
            <Ionicons name="time-outline" size={19} color={COLORS.blue} />
          </View>
          <Text style={styles.statNumber}>
            {(totalWorkingHours / 60).toFixed(1)}h
          </Text>
          <Text style={styles.statLabel}>Tổng giờ</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleContainer}>
          <Text style={styles.sectionTitle}>Lịch làm việc</Text>
          <Text style={styles.sectionSubtitle}>Chọn ngày để xem lịch</Text>
        </View>

        <TouchableOpacity style={styles.dateButton} onPress={onOpenDatePicker}>
          <Ionicons name="calendar-outline" size={17} color={COLORS.primary} />
          <Text style={styles.dateButtonText}>
            {formatDisplayDate(formatDate(selectedDate))}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.selectedDateBox}>
        <View style={styles.selectedDateLeft}>
          <View style={styles.dateSquare}>
            <Text style={styles.dateSquareDay}>{selectedDate.getDate()}</Text>
            <Text style={styles.dateSquareMonth}>
              TH{selectedDate.getMonth() + 1}
            </Text>
          </View>

          <View style={styles.selectedDateInfo}>
            <Text style={styles.selectedDayName}>
              {getDayName(selectedDate)}
            </Text>
            <Text style={styles.selectedDayDate}>
              {formatDisplayDate(formatDate(selectedDate))}
            </Text>
          </View>
        </View>

        <View style={styles.scheduleCount}>
          <Text style={styles.scheduleCountNumber}>{filteredCount}</Text>
          <Text style={styles.scheduleCountText}>Ca làm</Text>
        </View>
      </View>
    </View>
  );
}

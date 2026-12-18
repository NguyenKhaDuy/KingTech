import React from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import AppIcon from "./AppIcon";
import { COLORS, MONTH_NAMES_VI, WEEK_DAYS_VI } from "./bookingConstants";
import {
  formatDate,
  getCalendarDays,
  sameCalendarDay,
  startOfDay,
} from "./bookingUtils";
export default function DatePickerModal({
  visible,
  dateDraft,
  calendarMonth,
  onClose,
  onChangeDay,
  onChangeMonth,
  onConfirm,
}) {
  const today = new Date();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      presentationStyle="overFullScreen"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={s.overlay}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={s.content}>
          <View style={s.header}>
            <View style={{ flex: 1 }}>
              <Text style={s.title}>Chọn ngày thực hiện</Text>
              <Text style={s.subtitle}>Đã chọn: {formatDate(dateDraft)}</Text>
            </View>
            <TouchableOpacity style={s.close} onPress={onClose}>
              <AppIcon name="close" color={COLORS.heading} />
            </TouchableOpacity>
          </View>
          <View style={s.month}>
            <TouchableOpacity
              style={s.arrow}
              onPress={() => onChangeMonth(-1)}
              disabled={
                calendarMonth.getFullYear() === today.getFullYear() &&
                calendarMonth.getMonth() === today.getMonth()
              }
            >
              <Text style={s.arrowText}>‹</Text>
            </TouchableOpacity>
            <Text style={s.monthTitle}>
              {MONTH_NAMES_VI[calendarMonth.getMonth()]}{" "}
              {calendarMonth.getFullYear()}
            </Text>
            <TouchableOpacity style={s.arrow} onPress={() => onChangeMonth(1)}>
              <Text style={s.arrowText}>›</Text>
            </TouchableOpacity>
          </View>
          <View style={s.grid}>
            {WEEK_DAYS_VI.map((day) => (
              <View key={day} style={s.week}>
                <Text style={s.weekText}>{day}</Text>
              </View>
            ))}
            {getCalendarDays(calendarMonth).map((day, index) => {
              if (!day) return <View key={`blank-${index}`} style={s.day} />;
              const date = new Date(
                  calendarMonth.getFullYear(),
                  calendarMonth.getMonth(),
                  day,
                ),
                past = startOfDay(date) < startOfDay(today),
                selected = sameCalendarDay(date, dateDraft),
                isToday = sameCalendarDay(date, today);
              return (
                <TouchableOpacity
                  key={day}
                  style={[
                    s.day,
                    selected && s.selected,
                    isToday && !selected && s.today,
                  ]}
                  disabled={past}
                  onPress={() => onChangeDay(day)}
                >
                  <Text
                    style={[
                      s.dayText,
                      past && s.disabled,
                      selected && s.selectedText,
                      isToday && !selected && s.todayText,
                    ]}
                  >
                    {day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={s.actions}>
            <TouchableOpacity style={s.cancel} onPress={onClose}>
              <Text style={s.cancelText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.confirm} onPress={onConfirm}>
              <Text style={s.confirmText}>Xác nhận ngày</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
const s = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 18,
    backgroundColor: "rgba(15,23,42,.58)",
  },
  content: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: "#fff",
    borderRadius: 23,
    paddingHorizontal: 17,
    paddingTop: 18,
    paddingBottom: 16,
    elevation: 25,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: { fontSize: 17, fontWeight: "900", color: COLORS.heading },
  subtitle: { fontSize: 12, color: COLORS.secondary, marginTop: 5 },
  close: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  month: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
    marginBottom: 12,
  },
  arrow: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowText: {
    color: COLORS.primary,
    fontSize: 28,
    lineHeight: 31,
    fontWeight: "800",
  },
  monthTitle: { color: COLORS.heading, fontSize: 15, fontWeight: "900" },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  week: {
    width: "14.2857%",
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  weekText: { color: COLORS.secondary, fontSize: 11, fontWeight: "800" },
  day: {
    width: "14.2857%",
    height: 41,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
  },
  selected: { backgroundColor: COLORS.primary },
  today: { borderWidth: 1, borderColor: COLORS.primary },
  dayText: { color: COLORS.text, fontSize: 13, fontWeight: "700" },
  disabled: { color: "#CBD5E1" },
  selectedText: { color: "#fff", fontWeight: "900" },
  todayText: { color: COLORS.primary, fontWeight: "900" },
  actions: { flexDirection: "row", gap: 9, marginTop: 16 },
  cancel: {
    flex: 1,
    minHeight: 45,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: { color: COLORS.secondary, fontSize: 13, fontWeight: "800" },
  confirm: {
    flex: 1.5,
    minHeight: 45,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmText: { color: "#fff", fontSize: 13, fontWeight: "900" },
});

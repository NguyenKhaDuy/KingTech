import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import AppIcon from "./AppIcon";
import { COLORS } from "./bookingConstants";
import { formatDate, formatTime } from "./bookingUtils";
export default function DateTimeSection({
  date,
  time,
  onPickDate,
  onPickTime,
}) {
  return (
    <View style={s.section}>
      <Text style={s.label}>
        Thời gian thực hiện <Text style={s.required}>*</Text>
      </Text>
      <View style={s.row}>
        <TouchableOpacity style={s.button} onPress={onPickDate}>
          <View style={s.icon}>
            <AppIcon name="calendar-outline" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.caption}>NGÀY THỰC HIỆN</Text>
            <Text style={s.value}>{formatDate(date)}</Text>
          </View>
          <AppIcon
            name="chevron-forward"
            color={COLORS.placeholder}
            size={17}
          />
        </TouchableOpacity>
        <TouchableOpacity style={s.button} onPress={onPickTime}>
          <View style={s.icon}>
            <AppIcon name="time-outline" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.caption}>GIỜ BẮT ĐẦU</Text>
            <Text style={s.value}>{formatTime(time).slice(0, 5)}</Text>
          </View>
          <AppIcon
            name="chevron-forward"
            color={COLORS.placeholder}
            size={17}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  section: { marginBottom: 21 },
  label: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 9,
  },
  required: { color: COLORS.danger },
  row: { flexDirection: "row", gap: 9 },
  button: {
    flex: 1,
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 10,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#fff",
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  caption: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.35,
    color: COLORS.secondary,
    marginBottom: 5,
  },
  value: { fontSize: 13, fontWeight: "800", color: COLORS.text },
});

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import AppIcon from "./AppIcon";
import { COLORS } from "./bookingConstants";
import { getServiceName } from "./bookingUtils";
export default function ServiceSelector({ selectedService, onPress }) {
  return (
    <View style={s.section}>
      <Text style={s.label}>
        Dịch vụ cần sửa chữa <Text style={s.required}>*</Text>
      </Text>
      <TouchableOpacity style={s.button} activeOpacity={0.75} onPress={onPress}>
        <View style={s.icon}>
          <AppIcon name="construct-outline" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.caption}>DỊCH VỤ</Text>
          <Text
            style={[s.value, !selectedService && s.placeholder]}
            numberOfLines={2}
          >
            {selectedService
              ? getServiceName(selectedService)
              : "Chọn dịch vụ bạn cần"}
          </Text>
        </View>
        <AppIcon name="chevron-down" color={COLORS.secondary} />
      </TouchableOpacity>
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
  button: {
    minHeight: 72,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  icon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  caption: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: COLORS.secondary,
    marginBottom: 4,
  },
  value: { fontSize: 14, fontWeight: "700", color: COLORS.text },
  placeholder: { color: COLORS.placeholder },
});

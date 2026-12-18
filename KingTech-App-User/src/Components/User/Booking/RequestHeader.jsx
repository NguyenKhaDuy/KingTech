import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import AppIcon from "./AppIcon";
import { COLORS } from "./bookingConstants";
export default function RequestHeader({ onBack }) {
  return (
    <View style={s.header}>
      <TouchableOpacity
        style={s.back}
        onPress={onBack}
        accessibilityLabel="Quay lại"
      >
        <AppIcon name="arrow-back" size={23} color={COLORS.heading} />
      </TouchableOpacity>
      <View style={{ flex: 1 }}>
        <Text style={s.title}>Đặt lịch dịch vụ</Text>
        <Text style={s.sub}>Đặt lịch sửa chữa tại nhà cùng KingTech</Text>
      </View>
      <View style={s.logo}>
        <AppIcon name="construct" size={20} color="#fff" />
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  back: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: {
    fontSize: 21,
    fontWeight: "900",
    color: COLORS.heading,
    letterSpacing: -0.4,
  },
  sub: { marginTop: 4, fontSize: 12, color: COLORS.secondary },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
});

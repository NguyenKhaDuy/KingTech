import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const STATUS_MAP = {
  6: {
    label: "Đã nhận",
    background: "#EFF6FF",
    color: "#2563EB",
    icon: "checkmark-circle-outline",
  },

  7: {
    label: "Đang sửa",
    background: "#FFF7ED",
    color: "#EA580C",
    icon: "construct-outline",
  },

  8: {
    label: "Hoàn thành",
    background: "#ECFDF5",
    color: "#16A34A",
    icon: "checkmark-done-circle-outline",
  },

  14: {
    label: "Đã hủy",
    background: "#FEF2F2",
    color: "#DC2626",
    icon: "close-circle-outline",
  },
};

const normalizeStatus = (value) => {
  if (value === null || value === undefined) return -1;

  const numeric = Number(value);
  if ([6, 7, 8, 14].includes(numeric)) return numeric;

  const map = {
    RECEIVED: 6,
    RECEIVING: 7,
    COMPLETED: 8,
    CANCEL: 14,
    CANCELLED: 14,
    CANCELED: 14,
  };

  return map[String(value).trim().toUpperCase()] ?? -1;
};

export default function StatusBadge({ status }) {
  const normalized = normalizeStatus(status);

  const config = STATUS_MAP[normalized] || {
    label: "Chưa xác định",
    background: "#F1F5F9",
    color: "#64748B",
    icon: "help-circle-outline",
  };

  return (
    <View style={[styles.badge, { backgroundColor: config.background }]}>
      <Ionicons name={config.icon} size={12} color={config.color} />

      <Text style={[styles.text, { color: config.color }]}>{config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 9,
    gap: 4,
  },

  text: {
    fontSize: 10,
    fontWeight: "800",
  },
});

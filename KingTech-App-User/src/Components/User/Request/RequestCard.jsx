import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import RequestRating from "./RequestRating";

const COLORS = {
  primary: "#F97316",
  primaryDark: "#EA580C",
  primaryLight: "#FFF7ED",
  text: "#0F172A",
  secondary: "#64748B",
  muted: "#94A3B8",
  border: "#E2E8F0",
  white: "#FFFFFF",
  success: "#16A34A",
  successLight: "#F0FDF4",
  blue: "#2563EB",
  blueLight: "#EFF6FF",
  danger: "#DC2626",
  dangerLight: "#FEF2F2",
  amber: "#D97706",
  amberLight: "#FFFBEB",
};

const STATUS = {
  WAITING_FOR_TECHNICIAN: {
    label: "Chờ thợ",
    color: COLORS.amber,
    bg: COLORS.amberLight,
    icon: "time-outline",
  },
  SEARCHING: {
    label: "Đang tìm thợ",
    color: COLORS.amber,
    bg: COLORS.amberLight,
    icon: "search-outline",
  },
  REQUEST_CREATED: {
    label: "Chờ thợ",
    color: COLORS.amber,
    bg: COLORS.amberLight,
    icon: "time-outline",
  },
  RECEIVED: {
    label: "Đã nhận",
    color: COLORS.blue,
    bg: COLORS.blueLight,
    icon: "checkmark-circle-outline",
  },
  ACCEPTED: {
    label: "Đã nhận",
    color: COLORS.blue,
    bg: COLORS.blueLight,
    icon: "checkmark-circle-outline",
  },
  TECHNICIAN_ACCEPTED: {
    label: "Đã nhận",
    color: COLORS.blue,
    bg: COLORS.blueLight,
    icon: "checkmark-circle-outline",
  },
  RECEIVING: {
    label: "Đang sửa",
    color: COLORS.amber,
    bg: COLORS.amberLight,
    icon: "construct-outline",
  },
  IN_PROGRESS: {
    label: "Đang sửa",
    color: COLORS.amber,
    bg: COLORS.amberLight,
    icon: "construct-outline",
  },
  COMPLETED: {
    label: "Hoàn thành",
    color: COLORS.success,
    bg: COLORS.successLight,
    icon: "checkmark-done-circle-outline",
  },
  CANCEL: {
    label: "Đã hủy",
    color: COLORS.danger,
    bg: COLORS.dangerLight,
    icon: "close-circle-outline",
  },
  CANCELED: {
    label: "Đã hủy",
    color: COLORS.danger,
    bg: COLORS.dangerLight,
    icon: "close-circle-outline",
  },
  CANCELLED: {
    label: "Đã hủy",
    color: COLORS.danger,
    bg: COLORS.dangerLight,
    icon: "close-circle-outline",
  },
};

export default function RequestCard({
  item = {},
  onPress,
  onViewDetail,
  onReview,
  onRatingDeleted,
}) {
  const rawStatus = String(
    item.status_code ??
      item.statusCode ??
      item.name_status ??
      item.status ??
      "",
  )
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
  const status = STATUS[rawStatus] || {
    label: rawStatus || "Chưa xác định",
    color: COLORS.secondary,
    bg: "#F1F5F9",
    icon: "help-circle-outline",
  };
  const isCompleted = rawStatus === "COMPLETED";
  const hasReviewed = !!(item.ratingTechnician || item.rating);
  const technicianName =
    item.technicicanDTO?.full_name ||
    item.technicianDTO?.full_name ||
    "Đang cập nhật";
  const requestId = item.id_request ?? item.idRequest;

  return (
    <View style={styles.card}>
      <TouchableOpacity
        activeOpacity={0.78}
        onPress={() => onViewDetail?.(item)}
        style={styles.main}
      >
        <View style={styles.topRow}>
          <View style={styles.serviceIcon}>
            <Ionicons
              name="construct-outline"
              size={21}
              color={COLORS.primary}
            />
          </View>
          <View style={styles.titleBlock}>
            <Text numberOfLines={1} style={styles.serviceName}>
              {item.name_service || "Dịch vụ sửa chữa"}
            </Text>
            {!!requestId && (
              <Text
                numberOfLines={1}
                ellipsizeMode="middle"
                style={styles.requestCode}
              >
                Mã yêu cầu: #{requestId}
              </Text>
            )}
          </View>
          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <Ionicons name={status.icon} size={13} color={status.color} />
            <Text style={[styles.statusText, { color: status.color }]}>
              {status.label}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.metaRow}>
          <Ionicons name="person-outline" size={15} color={COLORS.muted} />
          <Text style={styles.metaLabel}>Kỹ thuật viên</Text>
          <Text numberOfLines={1} style={styles.metaValue}>
            {technicianName}
          </Text>
        </View>
        {!!(item.scheduled_date || item.date) && (
          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={15} color={COLORS.muted} />
            <Text style={styles.metaLabel}>Lịch hẹn</Text>
            <Text style={styles.metaValue}>
              {[item.scheduled_date || item.date, item.scheduled_time]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          </View>
        )}
        <View style={styles.detailHint}>
          <Text style={styles.detailHintText}>Xem chi tiết yêu cầu</Text>
          <Ionicons name="chevron-forward" size={15} color={COLORS.primary} />
        </View>
      </TouchableOpacity>

      {!!item.rating && (
        <View style={{ paddingHorizontal: 14, paddingBottom: 13 }}>
          <RequestRating rating={item.rating} onDeleted={onRatingDeleted} />
        </View>
      )}
      {isCompleted && (
        <View style={styles.actions}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.invoiceButton}
            onPress={() => onPress?.(item)}
          >
            <Ionicons
              name="receipt-outline"
              size={16}
              color={COLORS.primaryDark}
            />
            <Text style={styles.invoiceButtonText}>Xem hóa đơn</Text>
          </TouchableOpacity>
          {!hasReviewed && (
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.reviewButton}
              onPress={() => onReview?.(item)}
            >
              <Ionicons name="star-outline" size={16} color={COLORS.white} />
              <Text style={styles.reviewButtonText}>Đánh giá</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 11,
    overflow: "hidden",
  },
  main: { padding: 14 },
  topRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  serviceIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  titleBlock: { flex: 1, gap: 4 },
  serviceName: { color: COLORS.text, fontSize: 14, fontWeight: "900" },
  requestCode: { color: COLORS.secondary, fontSize: 10 },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: { fontSize: 10, fontWeight: "800" },
  divider: { height: 1, backgroundColor: "#F1F5F9", marginVertical: 12 },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 8,
  },
  metaLabel: { color: COLORS.secondary, fontSize: 11 },
  metaValue: {
    flex: 1,
    color: COLORS.text,
    fontSize: 11,
    fontWeight: "700",
    textAlign: "right",
  },
  detailHint: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 3,
    marginTop: 3,
  },
  detailHintText: {
    color: COLORS.primaryDark,
    fontSize: 11,
    fontWeight: "800",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 14,
    paddingBottom: 13,
  },
  invoiceButton: {
    flex: 1,
    minHeight: 40,
    borderRadius: 11,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: "#FED7AA",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  invoiceButtonText: {
    color: COLORS.primaryDark,
    fontSize: 11,
    fontWeight: "800",
  },
  reviewButton: {
    flex: 1,
    minHeight: 40,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  reviewButtonText: { color: COLORS.white, fontSize: 11, fontWeight: "800" },
});

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const COLORS = {
  primary: "#F97316", primaryDark: "#EA580C", primaryLight: "#FFF7ED",
  text: "#0F172A", secondary: "#64748B", muted: "#94A3B8",
  border: "#E2E8F0", white: "#FFFFFF", success: "#16A34A",
  successLight: "#F0FDF4", danger: "#D97706", dangerLight: "#FFFBEB",
};

export default function BillCard({ item = {}, onPay, onViewInvoice }) {
  const formatMoney = (amount) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" })
      .format(Number(amount) || 0);
  const isUnpaid = String(item?.name_status || "").trim().toUpperCase() === "UNPAID";
  const invoiceId = item.id_invoices ?? item.id_invoice ?? "—";

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.iconBox}>
          <Ionicons name="receipt-outline" size={21} color={COLORS.primary} />
        </View>
        <View style={styles.info}>
          <Text style={styles.invoiceLabel}>HÓA ĐƠN</Text>
          <Text numberOfLines={1} style={styles.invoiceId}>#{invoiceId}</Text>
        </View>
        <View style={[styles.statusBadge, isUnpaid ? styles.unpaidBadge : styles.paidBadge]}>
          <View style={[styles.statusDot, { backgroundColor: isUnpaid ? COLORS.danger : COLORS.success }]} />
          <Text style={[styles.statusText, { color: isUnpaid ? COLORS.danger : COLORS.success }]}>
            {isUnpaid ? "Chưa thanh toán" : "Đã thanh toán"}
          </Text>
        </View>
      </View>

      <View style={styles.amountPanel}>
        <Text style={styles.amountLabel}>Tổng thanh toán</Text>
        <Text style={styles.amount}>{formatMoney(item.total_amount)}</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          activeOpacity={0.82}
          style={styles.viewButton}
          onPress={() => onViewInvoice?.(item)}
        >
          <Ionicons name="eye-outline" size={17} color={COLORS.secondary} />
          <Text style={styles.viewText}>Chi tiết</Text>
        </TouchableOpacity>
        {isUnpaid && (
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.payButton}
            onPress={() => onPay?.(item)}
          >
            <Ionicons name="wallet-outline" size={17} color={COLORS.white} />
            <Text style={styles.payText}>Thanh toán</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white, borderRadius: 18,
    borderWidth: 1, borderColor: COLORS.border,
    padding: 16, marginBottom: 12,
  },
  topRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconBox: {
    width: 43, height: 43, borderRadius: 13,
    backgroundColor: COLORS.primaryLight, alignItems: "center", justifyContent: "center",
  },
  info: { flex: 1, minWidth: 0, gap: 3 },
  invoiceLabel: { color: COLORS.muted, fontSize: 9, fontWeight: "900", letterSpacing: 0.8 },
  invoiceId: { color: COLORS.text, fontSize: 14, fontWeight: "900" },
  statusBadge: {
    flexDirection: "row", alignItems: "center", gap: 5,
    paddingHorizontal: 9, paddingVertical: 7, borderRadius: 20,
  },
  unpaidBadge: { backgroundColor: COLORS.dangerLight },
  paidBadge: { backgroundColor: COLORS.successLight },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 10, fontWeight: "800" },
  amountPanel: {
    backgroundColor: "#F8FAFC", borderRadius: 12,
    padding: 12, marginTop: 13, marginBottom: 12,
  },
  amountLabel: { color: COLORS.secondary, fontSize: 11 },
  amount: { color: COLORS.text, fontSize: 23, fontWeight: "800", marginTop: 4 },
  actions: { flexDirection: "row", gap: 8 },
  viewButton: {
    flex: 1, minHeight: 44, borderRadius: 11,
    backgroundColor: "#F1F5F9", flexDirection: "row",
    alignItems: "center", justifyContent: "center", gap: 6,
  },
  viewText: { color: COLORS.secondary, fontSize: 12, fontWeight: "800" },
  payButton: {
    flex: 1, minHeight: 44, borderRadius: 11,
    backgroundColor: COLORS.primary, flexDirection: "row",
    alignItems: "center", justifyContent: "center", gap: 6,
  },
  payText: { color: COLORS.white, fontSize: 12, fontWeight: "800" },
});

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("vi-VN") + " đ";

export default function TotalBox({ total, totalMaterial, laborCost }) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.icon}>
          <Ionicons name="calculator-outline" size={20} color="#EA580C" />
        </View>

        <Text style={styles.title}>Tổng kết hóa đơn</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Chi phí vật liệu</Text>
        <Text style={styles.value}>{formatMoney(totalMaterial)}</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Chi phí nhân công</Text>
        <Text style={styles.value}>{formatMoney(laborCost)}</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.totalRow}>
        <View>
          <Text style={styles.totalLabel}>TỔNG THANH TOÁN</Text>
          <Text style={styles.totalHint}>Đã bao gồm vật liệu và nhân công</Text>
        </View>

        <Text style={styles.totalPrice}>{formatMoney(total)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#E8EDF4",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },

  icon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: "#FFF7ED",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  title: {
    fontSize: 15,
    fontWeight: "800",
    color: "#172033",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  label: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
  },

  value: {
    fontSize: 12,
    color: "#334155",
    fontWeight: "700",
  },

  divider: {
    height: 1,
    backgroundColor: "#E8EDF4",
    marginVertical: 5,
  },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },

  totalLabel: {
    fontSize: 11,
    fontWeight: "900",
    color: "#64748B",
    letterSpacing: 0.5,
  },

  totalHint: {
    fontSize: 10,
    color: "#94A3B8",
    marginTop: 5,
  },

  totalPrice: {
    fontSize: 19,
    fontWeight: "900",
    color: "#F97316",
  },
});

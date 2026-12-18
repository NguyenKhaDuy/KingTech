import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import StatusBadge from "../StatusBadge/StatusBadge";
import ActionButtons from "../ActionButtons/ActionButtons";

const COLORS = {
  primary: "#F97316",
  text: "#172033",
  secondary: "#64748B",
  border: "#EDF0F5",
  white: "#FFFFFF",
};

export default function JobCard({ item }) {
  const formatId = (id) => {
    if (!id) return "---";
    return String(id).length > 16 ? `${String(id).slice(0, 8)}...` : id;
  };

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.serviceIcon}>
          <Ionicons name="construct-outline" size={22} color={COLORS.primary} />
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.service} numberOfLines={2}>
            {item.service || "Chưa xác định dịch vụ"}
          </Text>

          <Text style={styles.requestId}>Mã yêu cầu: #{formatId(item.id)}</Text>
        </View>

        <StatusBadge status={item.status} />
      </View>

      <View style={styles.divider} />

      <View style={styles.customerRow}>
        <View style={styles.customerIcon}>
          <Ionicons name="person-outline" size={16} color={COLORS.secondary} />
        </View>

        <View style={styles.customerInfo}>
          <Text style={styles.customerLabel}>Khách hàng</Text>

          <Text style={styles.customerName} numberOfLines={1}>
            {item.name || "Khách hàng"}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.actionHeader}>
        <Text style={styles.actionTitle}>Thao tác công việc</Text>
      </View>

      <ActionButtons
        status={item.status}
        orderId={item.id}
        invoice={item.invoice}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 15,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,

    shadowColor: "#172033",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.045,
    shadowRadius: 9,
    elevation: 2,
  },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  serviceIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "#FFF7ED",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 11,
  },

  infoContainer: {
    flex: 1,
    marginRight: 7,
  },

  service: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
    lineHeight: 20,
  },

  requestId: {
    fontSize: 10,
    color: COLORS.secondary,
    marginTop: 4,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 13,
  },

  customerRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  customerIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  customerInfo: {
    flex: 1,
  },

  customerLabel: {
    fontSize: 10,
    color: COLORS.secondary,
  },

  customerName: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: "700",
    marginTop: 3,
  },

  actionHeader: {
    marginBottom: 9,
  },

  actionTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.secondary,
  },
});

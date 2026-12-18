import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

const COLORS = {
  primary: "#F97316",
  blue: "#2563EB",
  green: "#16A34A",
  text: "#172033",
  secondary: "#64748B",
  border: "#E9EEF5",
  disabled: "#94A3B8",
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

function ActionButton({
  icon,
  label,
  color,
  background,
  onPress,
  disabled = false,
}) {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        { backgroundColor: background },
        disabled && styles.disabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.75}
    >
      <Ionicons name={icon} size={17} color={color} />

      <Text style={[styles.buttonText, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export default function ActionButtons({ status, orderId, invoice }) {
  const navigation = useNavigation();

  const currentStatus = normalizeStatus(status);

  const hasInvoice = !!invoice?.id_invoices;

  const isCompleted = currentStatus === 8;

  const canCreateInvoice = isCompleted && !hasInvoice;
  const canViewInvoice = hasInvoice;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <ActionButton
          icon="eye-outline"
          label="Chi tiết"
          color={COLORS.text}
          background="#F1F5F9"
          onPress={() => {
            navigation.navigate("RequestTechDetail", {
              orderId,
            });
          }}
        />

        <ActionButton
          icon="create-outline"
          label="Cập nhật"
          color={COLORS.blue}
          background="#EFF6FF"
          onPress={() => {
            navigation.navigate("UpdateRequestStatus", {
              orderId,
              currentStatus: status,
            });
          }}
        />
      </View>

      <View style={styles.row}>
        <ActionButton
          icon="document-text-outline"
          label="Tạo hóa đơn"
          color={COLORS.primary}
          background="#FFF7ED"
          disabled={!canCreateInvoice}
          onPress={() => {
            navigation.navigate("InvoiceCreate", {
              orderId,
            });
          }}
        />

        <ActionButton
          icon="receipt-outline"
          label="Xem hóa đơn"
          color={COLORS.green}
          background="#ECFDF5"
          disabled={!canViewInvoice}
          onPress={() => {
            navigation.navigate("InvoiceTechDetail", {
              invoiceId: invoice.id_invoices,
            });
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 8,
  },

  row: {
    flexDirection: "row",
    gap: 8,
  },

  button: {
    flex: 1,
    minHeight: 41,
    borderRadius: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 5,
    paddingVertical: 8,
  },

  buttonText: {
    fontSize: 11,
    fontWeight: "700",
  },

  disabled: {
    opacity: 0.35,
  },
});

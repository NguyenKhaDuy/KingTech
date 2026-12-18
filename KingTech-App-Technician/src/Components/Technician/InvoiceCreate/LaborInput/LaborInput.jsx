import React from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function LaborInput({ value, onChange }) {
  return (
    <View>
      <View style={styles.labelRow}>
        <Ionicons name="hammer-outline" size={16} color="#64748B" />
        <Text style={styles.label}>Tiền công thợ (VNĐ)</Text>
      </View>

      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          placeholder="Nhập chi phí nhân công"
          placeholderTextColor="#A0AEC0"
          keyboardType="numeric"
          value={String(value ?? "")}
          onChangeText={(text) => onChange(text.replace(/[^0-9]/g, ""))}
        />

        <View style={styles.currency}>
          <Text style={styles.currencyText}>VNĐ</Text>
        </View>
      </View>

      <Text style={styles.hint}>
        Nhập tổng chi phí nhân công cho yêu cầu sửa chữa.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 9,
  },

  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
  },

  inputWrapper: {
    height: 49,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 12,
  },

  input: {
    flex: 1,
    height: "100%",
    fontSize: 14,
    color: "#172033",
    fontWeight: "600",
  },

  currency: {
    backgroundColor: "#FFF7ED",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },

  currencyText: {
    color: "#EA580C",
    fontWeight: "800",
    fontSize: 10,
  },

  hint: {
    fontSize: 10,
    color: "#94A3B8",
    marginTop: 8,
  },
});

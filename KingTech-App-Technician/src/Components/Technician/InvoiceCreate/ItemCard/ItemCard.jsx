import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("vi-VN") + " đ";

export default function ItemCard({
  item,
  index = 0,
  onChange,
  onRemove,
  canRemove = true,
}) {
  const quantity = Number(item.quantity || 0);
  const price = Number(item.price || 0);
  const subtotal = quantity * price;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.number}>
          <Text style={styles.numberText}>{index + 1}</Text>
        </View>

        <Text style={styles.title}>Vật liệu #{index + 1}</Text>

        {canRemove && (
          <TouchableOpacity style={styles.removeButton} onPress={onRemove}>
            <Ionicons name="trash-outline" size={17} color="#EF4444" />
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.label}>Tên vật liệu</Text>
      <TextInput
        style={styles.input}
        placeholder="Ví dụ: Dây điện, ống nước..."
        placeholderTextColor="#A0AEC0"
        value={String(item.name ?? "")}
        onChangeText={(value) => onChange("name", value)}
      />

      <View style={styles.row}>
        <View style={styles.column}>
          <Text style={styles.label}>Số lượng</Text>
          <TextInput
            style={styles.input}
            placeholder="1"
            keyboardType="numeric"
            value={String(item.quantity ?? "")}
            onChangeText={(value) =>
              onChange("quantity", value.replace(/[^0-9]/g, ""))
            }
          />
        </View>

        <View style={styles.column}>
          <Text style={styles.label}>Đơn giá (đ)</Text>
          <TextInput
            style={styles.input}
            placeholder="0"
            keyboardType="numeric"
            value={String(item.price ?? "")}
            onChangeText={(value) =>
              onChange("price", value.replace(/[^0-9]/g, ""))
            }
          />
        </View>
      </View>

      <View style={styles.subtotal}>
        <Text style={styles.subtotalLabel}>Thành tiền</Text>
        <Text style={styles.subtotalValue}>{formatMoney(subtotal)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#F8FAFC",
    borderRadius: 15,
    padding: 13,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#EDF1F6",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },

  number: {
    width: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: "#FFEDD5",
    justifyContent: "center",
    alignItems: "center",
  },

  numberText: {
    color: "#EA580C",
    fontWeight: "800",
    fontSize: 12,
  },

  title: {
    flex: 1,
    fontSize: 13,
    fontWeight: "800",
    color: "#172033",
    marginLeft: 9,
  },

  removeButton: {
    width: 33,
    height: 33,
    borderRadius: 10,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
  },

  label: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748B",
    marginBottom: 7,
  },

  input: {
    height: 45,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 11,
    paddingHorizontal: 12,
    fontSize: 13,
    color: "#172033",
    marginBottom: 13,
  },

  row: {
    flexDirection: "row",
    gap: 11,
  },

  column: {
    flex: 1,
  },

  subtotal: {
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 11,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  subtotalLabel: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "600",
  },

  subtotalValue: {
    color: "#EA580C",
    fontSize: 14,
    fontWeight: "800",
  },
});

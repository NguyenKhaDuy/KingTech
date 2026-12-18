import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { s } from "./walletTransactionStyles";
import { C } from "./walletTransactionUtils";
export default function TransactionHeader({ navigation, onReload }) {
  return (
    <View style={s.header}>
      <TouchableOpacity
        style={s.back}
        onPress={() => navigation.goBack()}
        accessibilityLabel="Quay lại"
        accessibilityRole="button"
      >
        <Ionicons name="arrow-back" size={22} color={C.dark} />
      </TouchableOpacity>
      <View style={s.headerCenter}>
        <Text style={s.headerTitle}>Lịch sử giao dịch</Text>
        <Text style={s.headerSub}>KingTech Pay</Text>
      </View>
      <TouchableOpacity
        style={s.back}
        onPress={onReload}
        accessibilityLabel="Tải lại"
        accessibilityRole="button"
      >
        <Ionicons name="refresh-outline" size={21} color={C.dark} />
      </TouchableOpacity>
    </View>
  );
}

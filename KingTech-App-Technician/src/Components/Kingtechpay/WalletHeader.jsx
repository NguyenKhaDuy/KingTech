import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { s } from "./walletStyles";
import { C } from "./walletUtils";

export default function WalletHeader({ onBack }) {
  return (
    <View style={s.header}>
      <TouchableOpacity
        style={s.back}
        onPress={onBack}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel="Quay lại"
      >
        <Ionicons name="arrow-back" size={21} color={C.dark} />
      </TouchableOpacity>
      <View style={s.headerTextWrap}>
        <Text style={s.headerEyebrow}>KINGTECH SERVICE</Text>
        <Text style={s.headerTitle}>Ví điện tử</Text>
        <Text style={s.headerSubtitle}>Quản lý tài chính của bạn</Text>
      </View>
      <View style={s.headerSecure}>
        <Ionicons name="shield-checkmark" size={20} color={C.orange} />
      </View>
    </View>
  );
}

import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { s } from "./walletStyles";
import { C } from "./walletUtils";

export default function WalletAction({
  icon,
  title,
  subtitle,
  onPress,
  danger = false,
  disabled = false,
}) {
  return (
    <TouchableOpacity
      style={[s.action, disabled && { opacity: 0.48 }]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.78}
    >
      <View style={[s.actionIcon, danger && { backgroundColor: "#FFF0F0" }]}>
        <Ionicons name={icon} size={21} color={danger ? C.red : C.orange} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.actionTitle}>{title}</Text>
        {!!subtitle && <Text style={s.actionSub}>{subtitle}</Text>}
      </View>
      <View style={s.actionArrow}>
        <Ionicons name="chevron-forward" size={16} color="#8491A3" />
      </View>
    </TouchableOpacity>
  );
}

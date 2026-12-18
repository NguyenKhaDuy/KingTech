import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { s } from "./walletStyles";
import { C } from "./walletUtils";

export default function WalletNotice({ notice, onClose }) {
  if (!notice) return null;
  return (
    <View style={s.notice}>
      <View style={s.noticeIcon}>
        <Ionicons name="information" size={17} color={C.orange} />
      </View>
      <Text style={s.noticeText}>{String(notice)}</Text>
      <TouchableOpacity onPress={onClose} style={s.noticeClose}>
        <Ionicons name="close" size={17} color={C.gray} />
      </TouchableOpacity>
    </View>
  );
}

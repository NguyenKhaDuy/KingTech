import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import AppIcon from "./AppIcon";
import { COLORS } from "./bookingConstants";
export default function SubmitButton({ loading, onPress }) {
  return (
    <View>
      <TouchableOpacity
        style={[s.button, loading && s.disabled]}
        onPress={onPress}
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <AppIcon name="paper-plane-outline" size={20} color="#fff" />
        )}
        <Text style={s.text}>
          {loading ? "Đang gửi yêu cầu..." : "Gửi yêu cầu dịch vụ"}
        </Text>
      </TouchableOpacity>
      <Text style={s.note}>
        Vui lòng kiểm tra thông tin trước khi gửi yêu cầu.
      </Text>
    </View>
  );
}
const s = StyleSheet.create({
  button: {
    minHeight: 54,
    marginTop: 3,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 9,
    elevation: 3,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  disabled: { opacity: 0.65 },
  text: { fontSize: 15, fontWeight: "900", color: "#fff" },
  note: {
    textAlign: "center",
    marginTop: 11,
    fontSize: 11,
    color: COLORS.placeholder,
  },
});

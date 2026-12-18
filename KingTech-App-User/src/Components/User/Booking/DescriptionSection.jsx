import React from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";
import { COLORS, MAX_DESCRIPTION_LENGTH } from "./bookingConstants";
export default function DescriptionSection({ value, onChange }) {
  return (
    <View style={s.section}>
      <View style={s.row}>
        <Text style={s.label}>
          Mô tả yêu cầu <Text style={s.required}>*</Text>
        </Text>
        <Text style={s.count}>
          {value.length}/{MAX_DESCRIPTION_LENGTH}
        </Text>
      </View>
      <TextInput
        style={s.input}
        placeholder="Mô tả tình trạng, vị trí hư hỏng và yêu cầu..."
        placeholderTextColor={COLORS.placeholder}
        value={value}
        onChangeText={(v) => onChange(v.slice(0, MAX_DESCRIPTION_LENGTH))}
        multiline
        textAlignVertical="top"
        maxLength={MAX_DESCRIPTION_LENGTH}
      />
      <Text style={s.helper}>
        Mô tả càng cụ thể, kỹ thuật viên càng dễ chuẩn bị.
      </Text>
    </View>
  );
}
const s = StyleSheet.create({
  section: { marginBottom: 21 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 9,
  },
  required: { color: COLORS.danger },
  count: { fontSize: 11, color: COLORS.secondary, marginBottom: 9 },
  input: {
    minHeight: 125,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    backgroundColor: "#fff",
    padding: 14,
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 21,
  },
  helper: { fontSize: 11, color: COLORS.secondary, marginTop: 7 },
});

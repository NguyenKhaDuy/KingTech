import React from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet } from "react-native";
import AppIcon from "./AppIcon";
import { COLORS, MAX_IMAGES } from "./bookingConstants";
export default function ImageSection({ images, onPick, onCamera, onRemove }) {
  return (
    <View style={s.section}>
      <View style={s.row}>
        <Text style={s.label}>Hình ảnh minh họa</Text>
        <Text style={s.count}>
          {images.length}/{MAX_IMAGES}
        </Text>
      </View>
      <Text style={s.helper}>
        Đính kèm hình ảnh để kỹ thuật viên hiểu rõ tình trạng.
      </Text>
      <View style={s.actions}>
        <TouchableOpacity style={s.action} onPress={onPick}>
          <AppIcon name="images-outline" />
          <Text style={s.actionText}>Thư viện ảnh</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.action} onPress={onCamera}>
          <AppIcon name="camera-outline" />
          <Text style={s.actionText}>Chụp ảnh</Text>
        </TouchableOpacity>
      </View>
      {!!images.length && (
        <View style={s.grid}>
          {images.map((img, i) => (
            <View key={`${img.uri}-${i}`} style={s.item}>
              <Image source={{ uri: img.uri }} style={s.preview} />
              <TouchableOpacity style={s.remove} onPress={() => onRemove(i)}>
                <AppIcon name="close" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  section: { marginBottom: 22 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 8,
  },
  count: { fontSize: 11, color: COLORS.secondary, marginBottom: 8 },
  helper: {
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.secondary,
    marginBottom: 11,
  },
  actions: { flexDirection: "row", gap: 9 },
  action: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  actionText: { fontSize: 12, fontWeight: "800", color: COLORS.primaryDark },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 14 },
  item: { width: 88, height: 88, position: "relative" },
  preview: {
    width: "100%",
    height: "100%",
    borderRadius: 13,
    backgroundColor: COLORS.surface,
  },
  remove: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#DC2626",
    alignItems: "center",
    justifyContent: "center",
  },
});

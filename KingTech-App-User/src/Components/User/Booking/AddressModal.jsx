import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";
import AppIcon from "./AppIcon";
import { COLORS } from "./bookingConstants";
export default function AddressModal({ visible, results, onClose, onSelect }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      presentationStyle="overFullScreen"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={s.overlay}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={s.content}>
          <View style={s.handle} />
          <View style={s.header}>
            <View style={{ flex: 1 }}>
              <Text style={s.title}>Chọn địa chỉ</Text>
              <Text style={s.subtitle}>
                Chọn đúng địa điểm để lưu tọa độ chính xác.
              </Text>
            </View>
            <TouchableOpacity style={s.close} onPress={onClose}>
              <AppIcon name="close" color={COLORS.text} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <View style={s.empty}>
                <AppIcon
                  name="location-outline"
                  color={COLORS.placeholder}
                  size={30}
                />
                <Text style={s.emptyText}>Không có kết quả phù hợp.</Text>
              </View>
            }
            renderItem={({ item }) => (
              <TouchableOpacity
                style={s.item}
                onPress={() => onSelect(item)}
                activeOpacity={0.7}
              >
                <View style={s.pin}>
                  <AppIcon name="location" size={19} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.name}>{item.display_name}</Text>
                  {!!item.category && (
                    <Text style={s.category}>{item.category}</Text>
                  )}
                  {item.distance != null && (
                    <Text style={s.distance}>
                      Cách vị trí hiện tại khoảng{" "}
                      {item.distance < 1
                        ? `${Math.round(item.distance * 1000)} m`
                        : `${item.distance.toFixed(1)} km`}
                    </Text>
                  )}
                  <Text style={s.coords}>
                    {item.latitude.toFixed(6)}, {item.longitude.toFixed(6)}
                  </Text>
                </View>
                <AppIcon
                  name="chevron-forward"
                  color={COLORS.placeholder}
                  size={17}
                />
              </TouchableOpacity>
            )}
          />
        </View>
      </View>
    </Modal>
  );
}
const s = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15,23,42,.48)",
  },
  content: {
    maxHeight: "84%",
    minHeight: 280,
    height: "76%",
    backgroundColor: "#fff",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 24,
    elevation: 20,
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 3,
    backgroundColor: "#CBD5E1",
    alignSelf: "center",
    marginBottom: 15,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginBottom: 5,
  },
  title: { fontSize: 19, fontWeight: "900", color: COLORS.heading },
  subtitle: { fontSize: 11, color: COLORS.secondary, marginTop: 4 },
  close: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  item: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 13,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  pin: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { fontSize: 13, lineHeight: 19, fontWeight: "700", color: COLORS.text },
  category: { marginTop: 3, fontSize: 11, color: COLORS.primary },
  distance: { marginTop: 3, fontSize: 11, color: COLORS.secondary },
  coords: { marginTop: 3, fontSize: 10, color: COLORS.placeholder },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8 },
  emptyText: { fontSize: 13, color: COLORS.secondary },
});

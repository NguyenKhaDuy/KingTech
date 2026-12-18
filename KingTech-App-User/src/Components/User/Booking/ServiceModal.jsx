import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Platform,
} from "react-native";
import AppIcon from "./AppIcon";
import { COLORS } from "./bookingConstants";
import { getServiceId, getServiceName } from "./bookingUtils";
export default function ServiceModal({
  visible,
  services,
  selectedService,
  loading,
  onClose,
  onSelect,
  onReload,
}) {
  const selectedId = getServiceId(selectedService);
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      presentationStyle="overFullScreen"
      statusBarTranslucent
      navigationBarTranslucent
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
              <Text style={s.title}>Chọn dịch vụ</Text>
              <Text style={s.subtitle}>Bạn đang cần hỗ trợ vấn đề nào?</Text>
            </View>
            <TouchableOpacity style={s.close} onPress={onClose}>
              <AppIcon name="close" color={COLORS.text} />
            </TouchableOpacity>
          </View>
          {loading ? (
            <View style={s.empty}>
              <ActivityIndicator color={COLORS.primary} size="large" />
              <Text style={s.emptyText}>Đang tải dịch vụ...</Text>
            </View>
          ) : !services.length ? (
            <View style={s.empty}>
              <AppIcon
                name="construct-outline"
                size={34}
                color={COLORS.placeholder}
              />
              <Text style={s.emptyText}>Chưa có dữ liệu dịch vụ.</Text>
              <TouchableOpacity style={s.retry} onPress={onReload}>
                <Text style={s.retryText}>Tải lại danh sách</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              style={{ flex: 1 }}
              data={services}
              keyExtractor={(item, index) =>
                String(getServiceId(item) ?? index)
              }
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const id = getServiceId(item),
                  active =
                    id != null &&
                    selectedId != null &&
                    String(id) === String(selectedId);
                return (
                  <TouchableOpacity
                    style={[s.item, active && s.selected]}
                    onPress={() => onSelect(item)}
                    activeOpacity={0.75}
                  >
                    <View style={[s.icon, active && s.iconActive]}>
                      <AppIcon
                        name="construct-outline"
                        color={active ? COLORS.primary : "#64748B"}
                      />
                    </View>
                    <Text style={s.name}>{getServiceName(item)}</Text>
                    {active && (
                      <AppIcon name="checkmark-circle" color={COLORS.primary} />
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}
const s = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15,23,42,.5)",
  },
  content: {
    width: "100%",
    height: "78%",
    maxHeight: "88%",
    backgroundColor: "#fff",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: Platform.OS === "ios" ? 30 : 22,
    elevation: 24,
    overflow: "hidden",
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
    minHeight: 65,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 5,
  },
  selected: { backgroundColor: COLORS.primaryLight, borderRadius: 12 },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  iconActive: { backgroundColor: "#FFEDD5" },
  name: { flex: 1, fontSize: 14, fontWeight: "700", color: COLORS.text },
  empty: {
    flex: 1,
    minHeight: 170,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  emptyText: { fontSize: 13, color: COLORS.secondary, textAlign: "center" },
  retry: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 11,
    backgroundColor: COLORS.primaryLight,
  },
  retryText: { color: COLORS.primary, fontWeight: "800" },
});

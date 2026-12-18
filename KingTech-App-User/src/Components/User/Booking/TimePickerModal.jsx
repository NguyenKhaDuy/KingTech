import React from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import AppIcon from "./AppIcon";
import { COLORS } from "./bookingConstants";
import { formatTime } from "./bookingUtils";
export default function TimePickerModal({
  visible,
  timeDraft,
  onClose,
  onChangePart,
  onConfirm,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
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
          <View style={s.header}>
            <View style={{ flex: 1 }}>
              <Text style={s.title}>Chọn giờ thực hiện</Text>
              <Text style={s.subtitle}>
                Đã chọn: {formatTime(timeDraft).slice(0, 5)}
              </Text>
            </View>
            <TouchableOpacity style={s.close} onPress={onClose}>
              <AppIcon name="close" color={COLORS.heading} />
            </TouchableOpacity>
          </View>
          <View style={s.body}>
            {[
              ["hour", "GIỜ", timeDraft.getHours()],
              ["minute", "PHÚT", timeDraft.getMinutes()],
            ].map(([part, label, value], index) => (
              <React.Fragment key={part}>
                {index === 1 && <Text style={s.separator}>:</Text>}
                <View style={s.column}>
                  <Text style={s.label}>{label}</Text>
                  <TouchableOpacity
                    style={s.adjust}
                    onPress={() => onChangePart(part, 1)}
                  >
                    <Text style={s.adjustText}>+</Text>
                  </TouchableOpacity>
                  <View style={s.valueBox}>
                    <Text style={s.value}>
                      {String(value).padStart(2, "0")}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={s.adjust}
                    onPress={() =>
                      onChangePart(part, -(part === "minute" ? 5 : 1))
                    }
                  >
                    <Text style={s.adjustText}>−</Text>
                  </TouchableOpacity>
                </View>
              </React.Fragment>
            ))}
          </View>
          <Text style={s.hint}>
            Mỗi lần bấm nút phút sẽ tăng hoặc giảm 5 phút.
          </Text>
          <View style={s.actions}>
            <TouchableOpacity style={s.cancel} onPress={onClose}>
              <Text style={s.cancelText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.confirm} onPress={onConfirm}>
              <Text style={s.confirmText}>Xác nhận giờ</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
const s = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 18,
    backgroundColor: "rgba(15,23,42,.58)",
  },
  content: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: "#fff",
    borderRadius: 23,
    paddingHorizontal: 17,
    paddingTop: 18,
    paddingBottom: 16,
    elevation: 25,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: { fontSize: 17, fontWeight: "900", color: COLORS.heading },
  subtitle: { fontSize: 12, color: COLORS.secondary, marginTop: 5 },
  close: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 18,
    paddingVertical: 22,
  },
  column: { alignItems: "center", gap: 9 },
  label: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1,
  },
  adjust: {
    width: 66,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  adjustText: {
    color: COLORS.primary,
    fontSize: 24,
    fontWeight: "800",
    lineHeight: 28,
  },
  valueBox: {
    width: 80,
    height: 68,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  value: {
    color: COLORS.heading,
    fontSize: 30,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  separator: {
    color: COLORS.heading,
    fontSize: 29,
    fontWeight: "900",
    marginTop: 25,
  },
  hint: {
    color: COLORS.secondary,
    fontSize: 11,
    textAlign: "center",
    marginBottom: 8,
  },
  actions: { flexDirection: "row", gap: 9, marginTop: 8 },
  cancel: {
    flex: 1,
    minHeight: 45,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: { color: COLORS.secondary, fontSize: 13, fontWeight: "800" },
  confirm: {
    flex: 1.5,
    minHeight: 45,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmText: { color: "#fff", fontSize: 13, fontWeight: "900" },
});

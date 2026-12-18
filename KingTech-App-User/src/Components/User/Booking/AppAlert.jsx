import React from "react";
import { Modal, View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "./bookingConstants";
export default function AppAlert({ alert, onClose }) {
  const color =
    alert.type === "success"
      ? "#16A34A"
      : alert.type === "error"
        ? "#DC2626"
        : COLORS.primary;
  const icon =
    alert.type === "success"
      ? "checkmark"
      : alert.type === "error"
        ? "close"
        : "information";
  return (
    <Modal
      visible={alert.visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={s.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={s.card}>
          <View
            style={[
              s.icon,
              {
                backgroundColor:
                  alert.type === "success"
                    ? "#DCFCE7"
                    : alert.type === "error"
                      ? "#FEE2E2"
                      : COLORS.primaryLight,
              },
            ]}
          >
            <Ionicons name={icon} size={29} color={color} />
          </View>
          <Text style={s.title}>{alert.title}</Text>
          <Text style={s.message}>{alert.message}</Text>
          <View style={s.actions}>
            {alert.buttons.map((button, index) => (
              <Pressable
                key={`${button.text || "button"}-${index}`}
                style={({ pressed }) => [
                  s.button,
                  index === alert.buttons.length - 1 ? s.primary : s.secondary,
                  pressed && { opacity: 0.8 },
                ]}
                onPress={() => {
                  onClose();
                  if (typeof button.onPress === "function")
                    setTimeout(button.onPress, 120);
                }}
              >
                <Text
                  style={[
                    s.buttonText,
                    index === alert.buttons.length - 1
                      ? s.primaryText
                      : s.secondaryText,
                  ]}
                >
                  {button.text || "Đã hiểu"}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}
const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,.48)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 26,
  },
  card: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#fff",
    borderRadius: 23,
    paddingHorizontal: 22,
    paddingTop: 25,
    paddingBottom: 19,
    alignItems: "center",
    elevation: 20,
  },
  icon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  title: {
    color: COLORS.heading,
    fontSize: 18,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 8,
  },
  message: {
    color: COLORS.secondary,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
  },
  actions: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 23,
    gap: 9,
  },
  button: {
    minHeight: 45,
    flex: 1,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 10,
  },
  primary: { backgroundColor: COLORS.primary },
  secondary: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  buttonText: { fontSize: 12, fontWeight: "900" },
  primaryText: { color: "#fff" },
  secondaryText: { color: "#475569" },
});

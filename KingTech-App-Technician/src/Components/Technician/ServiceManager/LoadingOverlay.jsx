import React from "react";
import { View, Text, StyleSheet, ActivityIndicator, Modal } from "react-native";

export default function LoadingOverlay({ visible, message }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={styles.box}>
          <ActivityIndicator size="large" color="#F97316" />
          <Text style={styles.title}>KINGTECH</Text>
          <Text style={styles.text}>{message || "Đang xử lý..."}</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.28)",
    justifyContent: "center",
    alignItems: "center",
  },
  box: {
    minWidth: 190,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 27,
    paddingVertical: 24,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 12,
  },
  title: {
    marginTop: 13,
    color: "#172033",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
  },
  text: {
    marginTop: 5,
    fontSize: 11,
    color: "#64748B",
    fontWeight: "600",
    textAlign: "center",
  },
});

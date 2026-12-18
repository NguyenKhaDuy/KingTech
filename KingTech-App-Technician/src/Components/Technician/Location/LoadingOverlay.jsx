import React from "react";
import { View, Text, ActivityIndicator, Modal } from "react-native";
import { COLORS } from "./locationStyles";

export default function LoadingOverlay({ visible, message = "Đang xử lý..." }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {}}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(15,23,42,0.32)",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            minWidth: 190,
            paddingHorizontal: 25,
            paddingVertical: 23,
            borderRadius: 20,
            backgroundColor: COLORS.white,
            alignItems: "center",
            elevation: 14,
            shadowColor: "#000",
            shadowOpacity: 0.16,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 7 },
          }}
        >
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={{ color: COLORS.text, fontSize: 10, fontWeight: "900", letterSpacing: 1, marginTop: 13 }}>
            KINGTECH
          </Text>
          <Text style={{ color: COLORS.subText, fontSize: 11, fontWeight: "600", marginTop: 5, textAlign: "center" }}>
            {message}
          </Text>
        </View>
      </View>
    </Modal>
  );
}

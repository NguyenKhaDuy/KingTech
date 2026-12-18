import React from "react";
import { View, Text, TouchableOpacity, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { noticeStyles } from "./styles";
export default function DebtNoticeModal({ notice, dismissNotice }) {
  return (
    <Modal
      visible={Boolean(notice)}
      transparent
      animationType="fade"
      statusBarTranslucent={false}
      onRequestClose={dismissNotice}
    >
      <View style={noticeStyles.overlay}>
        <View style={noticeStyles.card}>
          <View
            style={[
              noticeStyles.iconCircle,
              {
                backgroundColor:
                  notice?.type === "success"
                    ? "#DCFCE7"
                    : notice?.type === "error"
                      ? "#FEE2E2"
                      : "#FFF1D6",
              },
            ]}
          >
            <Ionicons
              name={
                notice?.type === "success"
                  ? "checkmark-circle"
                  : notice?.type === "error"
                    ? "close-circle"
                    : "alert-circle"
              }
              size={48}
              color={
                notice?.type === "success"
                  ? "#16A34A"
                  : notice?.type === "error"
                    ? "#DC2626"
                    : "#F59E0B"
              }
            />
          </View>
          <Text style={noticeStyles.title}>
            {String(notice?.title || "Thông báo")}
          </Text>
          <Text style={noticeStyles.message}>
            {String(notice?.message || "")}
          </Text>
          <TouchableOpacity
            style={noticeStyles.button}
            onPress={dismissNotice}
            activeOpacity={0.85}
          >
            <Text style={noticeStyles.buttonText}>Đã hiểu</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

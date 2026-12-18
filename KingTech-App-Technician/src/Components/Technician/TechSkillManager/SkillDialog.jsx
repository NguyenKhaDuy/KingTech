import React from "react";
import { Modal, View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./skillStyles";

const DIALOG_CONFIG = {
  success: {
    icon: "checkmark",
    color: "#16A34A",
    background: "#DCFCE7",
    button: "#16A34A",
    label: "THÀNH CÔNG",
  },
  error: {
    icon: "close",
    color: "#DC2626",
    background: "#FEE2E2",
    button: "#DC2626",
    label: "ĐÃ XẢY RA LỖI",
  },
  warning: {
    icon: "alert",
    color: "#D97706",
    background: "#FEF3C7",
    button: "#D97706",
    label: "LƯU Ý",
  },
  confirm: {
    icon: "trash-outline",
    color: "#DC2626",
    background: "#FEE2E2",
    button: "#DC2626",
    label: "XÁC NHẬN THAO TÁC",
  },
  info: {
    icon: "information",
    color: "#2563EB",
    background: "#DBEAFE",
    button: "#2563EB",
    label: "THÔNG BÁO",
  },
};

export default function SkillDialog({
  visible,
  type = "success",
  title,
  message,
  confirmText = "Đóng",
  cancelText = "Hủy",
  onClose,
  onConfirm,
}) {
  const config = DIALOG_CONFIG[type] || DIALOG_CONFIG.info;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.dialogOverlay}>
        <View style={styles.dialogCard}>
          <View
            style={[
              styles.dialogIconOuter,
              { backgroundColor: config.background },
            ]}
          >
            <View
              style={[
                styles.dialogIconInner,
                { borderColor: config.color + "30" },
              ]}
            >
              <Ionicons name={config.icon} size={31} color={config.color} />
            </View>
          </View>

          <Text style={[styles.dialogEyebrow, { color: config.color }]}>
            {config.label}
          </Text>
          <Text style={styles.dialogTitle}>{title}</Text>
          <Text style={styles.dialogMessage}>{message}</Text>

          <View style={styles.dialogActions}>
            {type === "confirm" && (
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.dialogCancelButton}
                onPress={onClose}
              >
                <Text style={styles.dialogCancelText}>{cancelText}</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.dialogConfirmButton,
                { backgroundColor: config.button },
                type === "confirm" && styles.dialogDeleteButton,
              ]}
              onPress={onConfirm}
            >
              <Text style={styles.dialogConfirmText}>{confirmText}</Text>
              <Ionicons
                name={type === "confirm" ? "trash-outline" : "arrow-forward"}
                size={17}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

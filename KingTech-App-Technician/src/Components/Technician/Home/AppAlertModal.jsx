import React from "react";
import { View, Text, TouchableOpacity, Modal } from "react-native";

import { Ionicons } from "@expo/vector-icons";

export default function AppAlertModal({
  visible,
  type,
  title,
  message,
  onClose,
  styles,
}) {
  const config = {
    success: {
      icon: "checkmark",
      color: "#16A36A",
      iconStyle: styles.alertIconSuccess,
      buttonStyle: styles.alertButtonSuccess,
    },

    warning: {
      icon: "warning-outline",
      color: "#D99000",
      iconStyle: styles.alertIconWarning,
      buttonStyle: styles.alertButtonWarning,
    },

    error: {
      icon: "close",
      color: "#E5484D",
      iconStyle: styles.alertIconError,
      buttonStyle: styles.alertButtonError,
    },
  };

  const current = config[type] || config.success;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.alertOverlay}>
        <View style={styles.alertCard}>
          <View style={[styles.alertIconWrap, current.iconStyle]}>
            <Ionicons name={current.icon} size={30} color={current.color} />
          </View>

          <Text style={styles.alertTitle}>{title}</Text>

          <Text style={styles.alertMessage}>{message}</Text>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.alertButton, current.buttonStyle]}
            onPress={onClose}
          >
            <Text style={styles.alertButtonText}>Đã hiểu</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

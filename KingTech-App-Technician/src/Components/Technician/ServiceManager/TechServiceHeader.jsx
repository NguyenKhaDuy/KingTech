import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./serviceStyles";

export default function TechServiceHeader({ onBack }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={onBack}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel="Quay lại"
      >
        <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
      </TouchableOpacity>

      <View style={styles.headerInfo}>
        <Text style={styles.headerTitle}>Quản lý dịch vụ</Text>
        <Text style={styles.headerSubtitle}>KINGTECH · TECHNICIAN</Text>
      </View>

      <View style={styles.headerIcon}>
        <Ionicons name="briefcase-outline" size={21} color="#FFFFFF" />
      </View>
    </View>
  );
}

import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./skillStyles";

export default function SkillHeader({ onBack }) {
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

      <View style={styles.headerTextWrap}>
        <Text style={styles.headerTitle}>Quản lý kỹ năng</Text>
        <Text style={styles.headerSubtitle}>KINGTECH · TECHNICIAN</Text>
      </View>

      <View style={styles.headerRight}>
        <Ionicons name="construct-outline" size={22} color="#FFFFFF" />
      </View>
    </View>
  );
}

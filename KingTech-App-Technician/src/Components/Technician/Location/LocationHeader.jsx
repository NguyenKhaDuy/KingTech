import React from "react";
import { View, Text, TouchableOpacity, StatusBar } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, styles } from "./locationStyles";

export default function LocationHeader({ onBack, onRefresh, refreshing }) {
  return (
    <>
      <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={onBack}
          activeOpacity={0.75}
        >
          <Ionicons name="arrow-back" size={21} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Khu vực hoạt động</Text>
          <Text style={styles.headerSubtitle}>KINGTECH · TECHNICIAN</Text>
        </View>

        <TouchableOpacity
          style={styles.headerButton}
          onPress={onRefresh}
          disabled={refreshing}
          activeOpacity={0.75}
        >
          <Ionicons
            name="refresh-outline"
            size={20}
            color={refreshing ? "rgba(255,255,255,0.55)" : "#FFFFFF"}
          />
        </TouchableOpacity>
      </View>
    </>
  );
}

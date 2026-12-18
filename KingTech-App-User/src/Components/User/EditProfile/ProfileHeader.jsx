import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styles from "./profileStyles";

export default function ProfileHeader({ onBack }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backButton} onPress={onBack}>
        <Ionicons name="arrow-back" size={23} color="#172033" />
      </TouchableOpacity>
      <View style={styles.headerTitle}>
        <Text style={styles.title}>Chỉnh sửa hồ sơ</Text>
        <Text style={styles.subtitle}>
          Cập nhật thông tin tài khoản của bạn
        </Text>
      </View>
      <View style={styles.headerRight}><Ionicons name="person-circle-outline" size={24} color="#FF6600" /></View>
    </View>
  );
}

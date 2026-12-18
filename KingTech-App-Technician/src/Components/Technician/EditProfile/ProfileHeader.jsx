import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styles from "./profileStyles";

export default function ProfileHeader({ onBack }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={onBack}
        activeOpacity={0.75}
      >
        <Ionicons name="arrow-back" size={22} color="#172033" />
      </TouchableOpacity>
      <View style={styles.headerTitle}>
        <Text style={styles.title}>Chỉnh sửa hồ sơ</Text>
        <Text style={styles.subtitle}>Cập nhật thông tin tài khoản</Text>
      </View>
      <View style={styles.headerRight}>
        <Ionicons name="person-circle-outline" size={25} color="#F97316" />
      </View>
    </View>
  );
}

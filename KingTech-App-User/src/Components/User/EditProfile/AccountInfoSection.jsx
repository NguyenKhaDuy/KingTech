import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styles from "./profileStyles";

function AccountInfoItem({ icon, label, value }) {
  return (
    <View style={styles.infoItem}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={20} color="#FF6600" />
      </View>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function AccountInfoSection({ createdAt, updatedAt }) {
  return (
    <View style={styles.accountInfo}>
      <Text style={styles.sectionTitle}>
        <Ionicons name="time-outline" size={18} color="#FF6600" />
        {"  "}Thông tin tài khoản
      </Text>
      <AccountInfoItem
        icon="calendar-outline"
        label="Ngày tạo tài khoản"
        value={createdAt}
      />
      <AccountInfoItem
        icon="refresh-outline"
        label="Cập nhật lần cuối"
        value={updatedAt}
      />
    </View>
  );
}

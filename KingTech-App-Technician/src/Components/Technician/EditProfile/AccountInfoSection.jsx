import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styles from "./profileStyles";

function AccountInfoItem({ icon, label, value }) {
  return (
    <View style={styles.infoItem}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={19} color="#F97316" />
      </View>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value || "Chưa có thông tin"}</Text>
      </View>
    </View>
  );
}

export default function AccountInfoSection({ createdAt, updatedAt }) {
  return (
    <View style={styles.accountInfo}>
      <View style={styles.sectionHeading}>
        <View style={styles.sectionIcon}>
          <Ionicons name="time-outline" size={19} color="#F97316" />
        </View>
        <View style={styles.sectionHeadingText}>
          <Text style={styles.sectionTitle}>Thông tin tài khoản</Text>
          <Text style={styles.sectionSubtitle}>Lịch sử tạo và cập nhật hồ sơ</Text>
        </View>
      </View>
      <AccountInfoItem icon="calendar-outline" label="Ngày tạo tài khoản" value={createdAt} />
      <AccountInfoItem icon="refresh-outline" label="Cập nhật lần cuối" value={updatedAt} />
    </View>
  );
}

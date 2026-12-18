import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styles from "./profileStyles";

export default function RoleBadge({ isTechnician }) {
  return (
    <View style={styles.roleContainer}>
      <View style={styles.roleIcon}>
        <Ionicons
          name={isTechnician ? "construct" : "person"}
          size={22}
          color="#FF6600"
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.roleTitle}>
          {isTechnician ? "Tài khoản kỹ thuật viên" : "Tài khoản khách hàng"}
        </Text>
        <Text style={styles.roleDescription}>
          {isTechnician
            ? "Quản lý thông tin cá nhân và nghề nghiệp"
            : "Quản lý thông tin cá nhân của bạn"}
        </Text>
      </View>
      <Ionicons name="checkmark-circle" size={21} color="#16A34A" />
    </View>
  );
}

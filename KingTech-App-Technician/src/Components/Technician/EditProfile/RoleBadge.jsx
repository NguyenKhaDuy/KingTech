import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styles from "./profileStyles";

export default function RoleBadge({ isTechnician }) {
  return (
    <View style={styles.roleContainer}>
      <View style={styles.roleIcon}>
        <Ionicons
          name={isTechnician ? "construct-outline" : "person-outline"}
          size={22}
          color="#F97316"
        />
      </View>
      <View style={styles.roleTextContainer}>
        <Text style={styles.roleTitle}>
          {isTechnician ? "Tài khoản kỹ thuật viên" : "Tài khoản khách hàng"}
        </Text>
        <Text style={styles.roleDescription}>
          {isTechnician
            ? "Quản lý thông tin cá nhân và nghề nghiệp"
            : "Quản lý thông tin cá nhân của bạn"}
        </Text>
      </View>
      <View style={styles.verifiedBadge}>
        <Ionicons name="checkmark" size={15} color="#16A34A" />
      </View>
    </View>
  );
}

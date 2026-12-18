import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styles from "./profileStyles";

export default function SaveProfileButton({ loading, onPress }) {
  return (
    <View style={styles.saveContainer}>
      <TouchableOpacity
        style={[styles.saveBtn, loading && styles.saveBtnDisabled]}
        onPress={onPress}
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <>
            <ActivityIndicator color="#FFFFFF" />
            <Text style={styles.saveText}>Đang lưu thay đổi...</Text>
          </>
        ) : (
          <>
            <Ionicons name="save-outline" size={19} color="#FFFFFF" />
            <Text style={styles.saveText}>Lưu thay đổi</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </>
        )}
      </TouchableOpacity>
      <View style={styles.footer}>
        <Ionicons name="shield-checkmark-outline" size={14} color="#94A3B8" />
        <Text style={styles.footerText}>Thông tin tài khoản của bạn luôn được bảo vệ</Text>
      </View>
    </View>
  );
}

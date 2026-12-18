import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styles from "./profileStyles";

export default function SaveProfileButton({ loading, onPress }) {
  return (
    <>
      <TouchableOpacity
        style={[styles.saveBtn, loading && styles.saveBtnDisabled]}
        onPress={onPress}
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Ionicons name="save-outline" size={20} color="#fff" />
            <Text style={styles.saveText}>Lưu thay đổi</Text>
          </>
        )}
      </TouchableOpacity>
      <Text style={styles.footerText}>Thông tin của bạn được cập nhật khi lưu</Text>
    </>
  );
}

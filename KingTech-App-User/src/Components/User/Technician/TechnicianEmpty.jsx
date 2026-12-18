import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styles from "./technicianStyles";

export default function TechnicianEmpty({ resetFilters }) {
  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Ionicons name="search-outline" size={32} color="#F97316" />
      </View>

      <Text style={styles.emptyTitle}>Không tìm thấy kỹ thuật viên</Text>

      <Text style={styles.emptyDescription}>
        Thử đổi bộ lọc hoặc chuyển sang trang khác.
      </Text>

      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.resetButton}
        onPress={resetFilters}
      >
        <Text style={styles.resetButtonText}>Đặt lại bộ lọc</Text>
      </TouchableOpacity>
    </View>
  );
}

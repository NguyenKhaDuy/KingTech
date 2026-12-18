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

export default function TechnicianPagination({
  page,
  totalPages,
  loadingPage,
  search,
  keyword,
  changePage,
}) {
  return (
    <View style={styles.pagination}>
      <TouchableOpacity
        accessibilityLabel="Trang trước"
        disabled={loadingPage || search.trim() !== keyword || page <= 1}
        onPress={() => changePage(page - 1)}
        style={[
          styles.pageButton,
          (loadingPage || page <= 1) && styles.pageDisabled,
        ]}
      >
        <Ionicons name="chevron-back" size={18} color="#F97316" />
        <Text style={styles.pageButtonText}>Trước</Text>
      </TouchableOpacity>
      <Text style={styles.pageNumber}>
        {page} / {totalPages}
      </Text>
      <TouchableOpacity
        accessibilityLabel="Trang sau"
        disabled={
          loadingPage || search.trim() !== keyword || page >= totalPages
        }
        onPress={() => changePage(page + 1)}
        style={[
          styles.pageButton,
          (loadingPage || page >= totalPages) && styles.pageDisabled,
        ]}
      >
        <Text style={styles.pageButtonText}>Sau</Text>
        <Ionicons name="chevron-forward" size={18} color="#F97316" />
      </TouchableOpacity>
    </View>
  );
}

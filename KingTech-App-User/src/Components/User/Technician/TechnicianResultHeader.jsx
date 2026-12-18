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

export default function TechnicianResultHeader({
  page,
  filtered,
  selectedSkill,
  selectedService,
  search,
  resetFilters,
}) {
  return (
    <View style={styles.resultHeader}>
      <View style={styles.resultHeaderLeft}>
        <Text style={styles.resultTitle}>Danh sách kỹ thuật viên</Text>

        <Text style={styles.resultSubtitle}>
          Trang {page}: {filtered.length} kỹ thuật viên phù hợp
        </Text>
      </View>

      {(selectedSkill !== "Tất cả" ||
        selectedService !== "Tất cả" ||
        search.length > 0) && (
        <TouchableOpacity activeOpacity={0.7} onPress={resetFilters}>
          <Text style={styles.clearFilter}>Xóa lọc</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

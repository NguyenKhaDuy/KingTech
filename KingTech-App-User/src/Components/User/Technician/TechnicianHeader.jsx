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

export default function TechnicianHeader() {
  return (
    <View style={styles.header}>
      <View style={styles.headerIcon}>
        <Ionicons name="people-outline" size={26} color="#F97316" />
      </View>
      <View style={styles.headerContent}>
        <Text style={styles.headerSmall}>KINGTECH SERVICE</Text>

        <Text style={styles.headerTitle}>Tìm thợ kỹ thuật</Text>

        <Text style={styles.headerSubtitle}>
          Chọn người phù hợp với nhu cầu của bạn
        </Text>
      </View>
    </View>
  );
}

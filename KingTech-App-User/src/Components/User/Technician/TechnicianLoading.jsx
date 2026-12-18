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
import { SafeAreaView } from "react-native-safe-area-context";
export default function TechnicianLoading() {
  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#F97316" />

      <Text style={styles.loadingText}>Đang tải danh sách thợ...</Text>
    </SafeAreaView>
  );
}

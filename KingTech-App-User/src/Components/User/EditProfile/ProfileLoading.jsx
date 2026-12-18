import React from "react";
import { View, Text, ActivityIndicator, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import styles from "./profileStyles";

export default function ProfileLoading() {
  return (
    <SafeAreaView style={styles.loadingContainer}>
      <StatusBar backgroundColor="#F5F7FA" barStyle="dark-content" />
      <ActivityIndicator size="large" color="#FF6600" />
      <Text style={styles.loadingText}>Đang tải thông tin hồ sơ...</Text>
    </SafeAreaView>
  );
}

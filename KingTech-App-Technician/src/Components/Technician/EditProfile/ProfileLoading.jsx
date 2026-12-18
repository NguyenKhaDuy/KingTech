import React from "react";
import { View, Text, ActivityIndicator, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import styles from "./profileStyles";

export default function ProfileLoading() {
  return (
    <SafeAreaView style={styles.loadingContainer} edges={["top", "left", "right"]}>
      <StatusBar backgroundColor="#F8FAFC" barStyle="dark-content" />
      <View style={styles.loadingCard}>
        <ActivityIndicator size="large" color="#F97316" />
        <Text style={styles.loadingText}>Đang tải thông tin hồ sơ...</Text>
      </View>
    </SafeAreaView>
  );
}

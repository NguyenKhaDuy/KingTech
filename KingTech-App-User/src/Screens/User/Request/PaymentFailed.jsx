import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const DebtPaymentFailed = ({ navigation }) => {
  // Quay lại màn hình quản lý công nợ để thanh toán lại
  const handleRetry = () => {
    navigation.reset({
      index: 0,
      routes: [
        {
          name: "TechDebtPaymentManage",
        },
      ],
    });
  };

  // Quay về trang chủ khách hàng
  const handleGoHome = () => {
    navigation.reset({
      index: 0,
      routes: [
        {
          name: "TechnicianMain",
          params: {
            screen: "Home",
          },
        },
      ],
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F7FB" />
      <View style={styles.resultCard}>
        <View style={styles.iconContainer}>
          <Ionicons name="close-circle" size={54} color="#EF4444" />
        </View>

        <Text style={styles.title}>Thanh toán thất bại!</Text>

        <Text style={styles.description}>
          Giao dịch thanh toán không thành công. Vui lòng kiểm tra lại thông tin
          hoặc thử thanh toán lại.
        </Text>

        <TouchableOpacity
          style={styles.retryButton}
          activeOpacity={0.8}
          onPress={handleRetry}
        >
          <Ionicons
            name="refresh"
            size={20}
            color="#FFFFFF"
            style={{ marginRight: 8 }}
          />

          <Text style={styles.retryText}>Thử thanh toán lại</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.homeButton}
          activeOpacity={0.8}
          onPress={handleGoHome}
        >
          <Text style={styles.homeText}>Quay về trang chủ</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FB",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 25,
  },

  resultCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 24,
    alignItems: "center",
  },
  iconContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEE2E2",
    marginBottom: 25,
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#172033",
    textAlign: "center",
    marginBottom: 12,
  },

  description: {
    fontSize: 15,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 23,
    marginBottom: 35,
  },

  retryButton: {
    width: "100%",
    backgroundColor: "#F97316",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    marginBottom: 12,
  },

  retryText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  homeButton: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },

  homeText: {
    color: "#334155",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default DebtPaymentFailed;

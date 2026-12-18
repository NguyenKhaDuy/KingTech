import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const DebtPaymentSuccess = ({ navigation }) => {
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
          <Ionicons name="checkmark-circle" size={54} color="#16A34A" />
        </View>

        <Text style={styles.title}>Thanh toán thành công!</Text>

        <Text style={styles.description}>
          Số tiền của bạn đã được thanh toán thành công.
        </Text>

        <TouchableOpacity
          style={styles.button}
          activeOpacity={0.8}
          onPress={handleGoHome}
        >
          <Text style={styles.buttonText}>Quay về trang chủ</Text>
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
    padding: 24,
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
    backgroundColor: "#DCFCE7",
    marginBottom: 24,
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
    marginBottom: 32,
    lineHeight: 23,
  },

  button: {
    width: "100%",
    backgroundColor: "#F97316",
    paddingVertical: 15,
    paddingHorizontal: 35,
    borderRadius: 12,
    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default DebtPaymentSuccess;

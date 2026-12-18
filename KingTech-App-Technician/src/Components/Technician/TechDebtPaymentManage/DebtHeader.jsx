import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./styles";
export default function DebtHeader({ navigation }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
        activeOpacity={0.7}
      >
        <Ionicons name="arrow-back" size={23} color="#172033" />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Thanh toán công nợ</Text>
      <View style={styles.headerRight} />
    </View>
  );
}

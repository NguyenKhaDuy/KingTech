import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

const COLORS = {
  primary: "#F97316",
  primaryDark: "#EA580C",
  primaryLight: "#FFF7ED",
  text: "#0F172A",
  secondary: "#64748B",
  border: "#E2E8F0",
  surface: "#F1F5F9",
  white: "#FFFFFF",
};

export default function TopTabs({ activeTab, setActiveTab }) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.tabBar}>
        <TouchableOpacity
          activeOpacity={0.8}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === "requests" }}
          onPress={() => setActiveTab("requests")}
          style={[styles.tab, activeTab === "requests" && styles.tabActive]}
        >
          <Ionicons name="document-text-outline" size={18} color={activeTab === "requests" ? COLORS.primaryDark : COLORS.secondary} />
          <Text style={[styles.tabText, activeTab === "requests" && styles.tabTextActive]}>
            Yêu cầu
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === "bills" }}
          onPress={() => setActiveTab("bills")}
          style={[styles.tab, activeTab === "bills" && styles.tabActive]}
        >
          <Ionicons name="receipt-outline" size={18} color={activeTab === "bills" ? COLORS.primaryDark : COLORS.secondary} />
          <Text style={[styles.tabText, activeTab === "bills" && styles.tabTextActive]}>
            Hóa đơn
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
  },
  tabBar: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 5,
  },
  tab: {
    flex: 1,
    minHeight: 43,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    paddingHorizontal: 12,
  },
  tabActive: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: "#FED7AA",
    shadowColor: "#9A3412",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 5,
    elevation: 2,
  },
  tabText: {
    color: COLORS.secondary,
    fontSize: 14,
    fontWeight: "700",
  },
  tabTextActive: {
    color: COLORS.primaryDark,
    fontWeight: "800",
  },
});

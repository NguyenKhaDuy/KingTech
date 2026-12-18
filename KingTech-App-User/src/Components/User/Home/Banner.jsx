import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
export default function Banner() {
  const navigation = useNavigation();
  return (
    <View style={styles.banner}>
      <View style={styles.circleTop} />
      <View style={styles.circleBottom} />
      <View style={styles.content}>
        <View style={styles.badge}>
          <Ionicons name="flash" size={13} color="#FFFFFF" />
          <Text style={styles.badgeText}>KINGTECH SERVICE</Text>
        </View>
        <Text style={styles.title}>Chăm sóc ngôi nhà của bạn</Text>
        <Text style={styles.description}>
          Đặt lịch nhanh chóng, thợ chuyên nghiệp tận nhà.
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.button}
          activeOpacity={0.85}
          onPress={() => navigation.navigate("Booking")}
        >
          <Text style={styles.buttonText}>Đặt lịch ngay</Text>
          <Ionicons name="arrow-forward" size={17} color="#EA580C" />
        </TouchableOpacity>
      </View>
      <View style={styles.imageWrapper}>
        <Image
          source={{
            uri: "https://cdn-icons-png.flaticon.com/512/2920/2920277.png",
          }}
          style={styles.image}
          resizeMode="contain"
        />
        <View style={styles.imageBadge}>
          <Ionicons name="checkmark-circle" size={15} color="#16A34A" />
          <Text style={styles.imageBadgeText}>Uy tín</Text>
        </View>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  banner: {
    minHeight: 210,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F97316",
    borderRadius: 24,
    padding: 18,
    overflow: "hidden",
    position: "relative",
    gap: 8,
  },
  circleTop: {
    position: "absolute",
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: "#FFFFFF",
    opacity: 0.12,
    top: -80,
    right: -55,
  },
  circleBottom: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "#C2410C",
    opacity: 0.22,
    bottom: -100,
    right: 40,
  },
  content: { flex: 1, minWidth: 0 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.4,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  description: {
    fontSize: 12,
    lineHeight: 18,
    color: "#FFFFFF",
    marginTop: 8,
    marginBottom: 16,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
    gap: 7,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    minHeight: 44,
    borderRadius: 12,
  },
  buttonText: { fontSize: 12, fontWeight: "800", color: "#C2410C" },
  imageWrapper: {
    width: "32%",
    aspectRatio: 0.85,
    alignItems: "center",
    justifyContent: "center",
  },
  image: { width: "100%", height: "85%" },
  imageBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 20,
  },
  imageBadgeText: { fontSize: 10, fontWeight: "700", color: "#334155" },
});

import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { apiGet } from "../../../utils/api";
import TechnicianCard from "../Home/TechnicianCard";
export default function TechnicianList({ navigation }) {
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let mounted = true;
    const fetchTechnicians = async () => {
      try {
        setLoading(true);
        const res = await apiGet("/outstanding/technician/");
        const data = Array.isArray(res?.data) ? res.data : [];
        if (mounted) setTechnicians(data);
      } catch (error) {
        console.error(
          "Fetch technicians error:",
          error.response?.data || error.message,
        );
        if (mounted) setTechnicians([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchTechnicians();
    return () => {
      mounted = false;
    };
  }, []);
  if (loading)
    return (
      <View style={styles.state}>
        <ActivityIndicator size="large" color="#F97316" />
        <Text style={styles.subtitle}>Đang tải kỹ thuật viên...</Text>
      </View>
    );
  return (
    <View style={styles.wrapper}>
      <View style={styles.heading}>
        <View style={styles.headingText}>
          <Text style={styles.title}>Được khách hàng yêu thích</Text>
          <Text style={styles.subtitle}>
            Những kỹ thuật viên có đánh giá nổi bật
          </Text>
        </View>
        <View style={styles.star}>
          <Ionicons name="star" size={18} color="#D97706" />
        </View>
      </View>
      {technicians.length === 0 ? (
        <View style={styles.state}>
          <Ionicons name="people-outline" size={34} color="#94A3B8" />
          <Text style={styles.title}>Chưa có kỹ thuật viên</Text>
          <Text style={styles.subtitle}>
            Danh sách kỹ thuật viên sẽ được cập nhật sớm.
          </Text>
        </View>
      ) : (
        technicians.map((item, index) => (
          <TechnicianCard
            key={item.id_user ?? item.idUser ?? index}
            item={item}
            navigation={navigation}
          />
        ))
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  wrapper: { width: "100%", gap: 10 },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  headingText: { flex: 1, minWidth: 0 },
  title: { fontSize: 13, fontWeight: "700", color: "#334155" },
  subtitle: { fontSize: 12, lineHeight: 18, color: "#64748B", marginTop: 3 },
  star: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: "#FFFBEB",
    alignItems: "center",
    justifyContent: "center",
  },
  state: {
    minHeight: 150,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 16,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
  },
});

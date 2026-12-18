import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { apiGet } from "../../../utils/api";
function ServiceIcon({ source }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [source?.uri]);
  return source && !failed ? (
    <Image
      source={source}
      style={styles.image}
      resizeMode="contain"
      onError={() => setFailed(true)}
    />
  ) : (
    <Ionicons name="construct-outline" size={30} color="#F97316" />
  );
}
export default function Services({ navigation }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetchServices();
  }, []);
  const fetchServices = async () => {
    try {
      setLoading(true);
      const res = await apiGet("/service/all/");
      setServices(Array.isArray(res?.data) ? res.data : []);
    } catch (error) {
      console.error(
        "Fetch dịch vụ lỗi:",
        error.response?.data || error.message,
      );
      setServices([]);
    } finally {
      setLoading(false);
    }
  };
  const getImageSrc = (icon) => {
    if (!icon) return null;
    if (icon.startsWith("data:image")) return { uri: icon };
    if (icon.startsWith("/9j/"))
      return { uri: `data:image/jpeg;base64,${icon}` };
    if (icon.startsWith("iVBOR"))
      return { uri: `data:image/png;base64,${icon}` };
    return { uri: `data:image/jpeg;base64,${icon}` };
  };
  const handleServicePress = (item) => {
    const serviceName = item.nameService;
    if (!serviceName) return;
    navigation.navigate("Technician", { selectedService: serviceName });
  };
  if (loading)
    return (
      <View style={styles.state}>
        <ActivityIndicator size="large" color="#F97316" />
        <Text style={styles.stateText}>Đang tải dịch vụ...</Text>
      </View>
    );
  if (!services.length)
    return (
      <View style={styles.state}>
        <Ionicons name="grid-outline" size={32} color="#94A3B8" />
        <Text style={styles.stateText}>Chưa có dịch vụ nào</Text>
      </View>
    );
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      nestedScrollEnabled
      contentContainerStyle={styles.list}
    >
      {services.map((item, index) => (
        <TouchableOpacity
          key={item.idService ?? index}
          accessibilityRole="button"
          style={styles.card}
          activeOpacity={0.75}
          onPress={() => handleServicePress(item)}
        >
          <View style={styles.icon}>
            <ServiceIcon source={getImageSrc(item.icon)} />
          </View>
          <Text style={styles.name} numberOfLines={2}>
            {item.nameService}
          </Text>
          <View style={styles.arrow}>
            <Ionicons name="arrow-forward" size={15} color="#F97316" />
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  list: { gap: 10, paddingVertical: 2, paddingRight: 2 },
  card: {
    width: 110,
    minHeight: 148,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 17,
    padding: 10,
    alignItems: "center",
    gap: 9,
  },
  icon: {
    width: 58,
    height: 58,
    borderRadius: 16,
    backgroundColor: "#FFF7ED",
    alignItems: "center",
    justifyContent: "center",
  },
  image: { width: 43, height: 43 },
  name: {
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 18,
    minHeight: 36,
    color: "#0F172A",
    textAlign: "center",
  },
  arrow: {
    width: 25,
    height: 25,
    borderRadius: 8,
    backgroundColor: "#FFF7ED",
    alignItems: "center",
    justifyContent: "center",
  },
  state: {
    minHeight: 145,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  stateText: { fontSize: 12, color: "#64748B" },
});

import React, { useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Header from "../../../Components/User/Home/Header";
import Banner from "../../../Components/User/Home/Banner";
import Services from "../../../Components/User/Home/Services";
import TechnicianList from "../../../Components/User/Home/TechnicianList";
import { NotificationContext } from "../../../Contexts/NotificationProvider ";
const BENEFITS = [
  {
    icon: "shield-checkmark-outline",
    title: "Thợ uy tín",
    description: "Đội ngũ được tuyển chọn",
  },
  {
    icon: "time-outline",
    title: "Nhanh chóng",
    description: "Đặt lịch dễ dàng",
  },
  {
    icon: "wallet-outline",
    title: "Minh bạch",
    description: "Chi phí rõ ràng",
  },
];
function SectionHeading({ icon, title, subtitle }) {
  return (
    <View style={styles.heading}>
      <View style={styles.icon}>
        <Ionicons name={icon} size={23} color="#F97316" />
      </View>
      <View style={styles.flex}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}
export default function HomeScreen({ navigation }) {
  const { unreadCount } = useContext(NotificationContext);
  const handleBooking = () => navigation.navigate("Booking");
  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <Header navigation={navigation} unreadCount={unreadCount} />
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces
        nestedScrollEnabled
      >
        <Banner />
        <View style={styles.benefits}>
          {BENEFITS.map((item, index) => (
            <View
              key={item.title}
              style={[styles.benefit, index > 0 && styles.separator]}
            >
              <View style={styles.icon}>
                <Ionicons name={item.icon} size={23} color="#F97316" />
              </View>
              <Text style={styles.benefitTitle}>{item.title}</Text>
              <Text style={styles.benefitDescription}>{item.description}</Text>
            </View>
          ))}
        </View>
        <View style={styles.section}>
          <SectionHeading
            icon="grid-outline"
            title="Dịch vụ của chúng tôi"
            subtitle="Giải pháp tiện ích cho ngôi nhà của bạn"
          />
          <Services navigation={navigation} />
        </View>
        <View style={styles.section}>
          <SectionHeading
            icon="people-outline"
            title="Kỹ thuật viên nổi bật"
            subtitle="Những người thợ được khách hàng tin tưởng"
          />
          <TechnicianList navigation={navigation} />
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.85}
          style={styles.booking}
          onPress={handleBooking}
        >
          <View style={styles.bookingIcon}>
            <Ionicons name="calendar-outline" size={25} color="#F97316" />
          </View>
          <View style={styles.flex}>
            <Text style={styles.bookingTitle}>Bạn cần hỗ trợ ngay?</Text>
            <Text style={styles.bookingDescription}>
              Đặt lịch để chúng tôi giúp bạn.
            </Text>
          </View>
          <Ionicons name="arrow-forward" size={21} color="#EA580C" />
        </TouchableOpacity>
        <View style={styles.footer}>
          <View style={styles.brand}>
            <Ionicons name="construct-outline" size={19} color="#F97316" />
            <Text style={styles.brandText}>
              King<Text style={{ color: "#F97316" }}>Tech</Text>
            </Text>
          </View>
          <Text style={styles.subtitle}>Đồng hành cùng ngôi nhà của bạn</Text>
          <Text style={styles.copyright}>
            © {new Date().getFullYear()} KingTech
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
  flex: { flex: 1, minWidth: 0 },
  content: {
    padding: 16,
    paddingBottom: 0,
    backgroundColor: "#F8FAFC",
    flexGrow: 1,
  },
  benefits: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingVertical: 16,
    marginTop: 16,
    marginBottom: 26,
  },
  benefit: { flex: 1, alignItems: "center", paddingHorizontal: 5, gap: 7 },
  separator: { borderLeftWidth: 1, borderLeftColor: "#F1F5F9" },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: "#FFF7ED",
    alignItems: "center",
    justifyContent: "center",
  },
  benefitTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0F172A",
    textAlign: "center",
  },
  benefitDescription: {
    fontSize: 10,
    lineHeight: 15,
    color: "#64748B",
    textAlign: "center",
  },
  section: { marginBottom: 26 },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginBottom: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.4,
  },
  subtitle: { fontSize: 12, lineHeight: 18, color: "#64748B", marginTop: 3 },
  booking: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 15,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#FED7AA",
    backgroundColor: "#FFF7ED",
  },
  bookingIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  bookingTitle: { fontSize: 14, fontWeight: "800", color: "#9A3412" },
  bookingDescription: {
    fontSize: 12,
    lineHeight: 18,
    color: "#9A3412",
    marginTop: 4,
  },
  footer: { alignItems: "center", paddingTop: 27, paddingBottom: 8 },
  brand: { flexDirection: "row", alignItems: "center", gap: 6 },
  brandText: { fontSize: 19, fontWeight: "800", color: "#0F172A" },
  copyright: { fontSize: 11, color: "#64748B", marginTop: 8 },
});

import React, { useCallback, useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Text,
  RefreshControl,
  StatusBar,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { apiGet } from "../../../utils/api";
import ProfileInfo from "../../../Components/User/WokerDetail/ProfileInfo";
import JobInfo from "../../../Components/User/WokerDetail/JobInfo";
import Skills from "../../../Components/User/WokerDetail/Skills";
import Services from "../../../Components/User/WokerDetail/Services";
import Schedule from "../../../Components/User/WokerDetail/Schedule";
import Reviews from "../../../Components/User/WokerDetail/Reviews";
import BookingButton from "../../../Components/User/WokerDetail/BookingButton";
const parseDate = (value) => {
  if (!value) return null;
  if (Array.isArray(value)) {
    const [y, m, d] = value;
    return new Date(y, m - 1, d);
  }
  if (typeof value === "string") {
    if (/^\d{2}-\d{2}-\d{4}$/.test(value)) {
      const [d, m, y] = value.split("-").map(Number);
      return new Date(y, m - 1, d);
    }
    if (/^\d{8}$/.test(value))
      return new Date(
        Number(value.slice(0, 4)),
        Number(value.slice(4, 6)) - 1,
        Number(value.slice(6, 8)),
      );
    const date = new Date(value);
    return isNaN(date.getTime()) ? null : date;
  }
  return null;
};
const parseTime = (value) => {
  if (Array.isArray(value))
    return { hour: Number(value[0] ?? 0), minute: Number(value[1] ?? 0) };
  if (typeof value === "string") {
    const [hour, minute] = value.replace(/,/g, ":").split(":");
    return { hour: Number(hour), minute: Number(minute) };
  }
  if (value && typeof value === "object")
    return { hour: Number(value.hour ?? 0), minute: Number(value.minute ?? 0) };
  return null;
};
const isWorkingNow = (schedules = []) => {
  const now = new Date();
  return (Array.isArray(schedules) ? schedules : []).some((s) => {
    const date = parseDate(s.date),
      start = parseTime(s.time_start),
      end = parseTime(s.time_end);
    if (!date || !start || !end) return false;
    const startDate = new Date(date),
      endDate = new Date(date);
    startDate.setHours(start.hour, start.minute, 0, 0);
    endDate.setHours(end.hour, end.minute, 0, 0);
    if (endDate <= startDate) endDate.setDate(endDate.getDate() + 1);
    return now >= startDate && now <= endDate;
  });
};
const getOnlineStatus = (tech) => {
  const status = String(tech?.status_technician ?? "")
    .trim()
    .toUpperCase();
  if (
    [
      "ONLINE",
      "ACTIVE",
      "AVAILABLE",
      "WORKING",
      "HOAT_DONG",
      "DANG_HOAT_DONG",
    ].includes(status)
  )
    return true;
  if (
    [
      "OFFLINE",
      "INACTIVE",
      "UNAVAILABLE",
      "DISABLED",
      "NGUNG_HOAT_DONG",
    ].includes(status)
  )
    return false;
  return isWorkingNow(tech?.technicianScheduleDTOS);
};
export default function WorkerDetailScreen({ route, navigation }) {
  const id = route?.params?.id;
  const insets = useSafeAreaInsets();
  const [techData, setTechData] = useState(null),
    [loading, setLoading] = useState(true),
    [refreshing, setRefreshing] = useState(false),
    [error, setError] = useState("");
  const fetchDetail = useCallback(
    async (isRefresh = false) => {
      if (id === undefined || id === null || id === "") {
        setError("Không tìm thấy mã kỹ thuật viên");
        setLoading(false);
        setRefreshing(false);
        return;
      }
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setError("");
        const response = await apiGet(
          `/detail-technician/id=${encodeURIComponent(String(id))}`,
          { timeout: 15000 },
        );
        if (response?.message && response.message !== "success")
          throw new Error(response.message);
        const data = response?.data ?? response;
        if (!data || typeof data !== "object" || Array.isArray(data))
          throw new Error("Dữ liệu kỹ thuật viên không hợp lệ");
        setTechData(data);
      } catch (err) {
        console.error("Fetch technician error:", err);
        setError("Không thể tải thông tin kỹ thuật viên");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [id],
  );
  useFocusEffect(
    useCallback(() => {
      fetchDetail();
    }, [fetchDetail]),
  );
  const renderHeader = () => (
    <View style={s.header}>
      <TouchableOpacity
        style={s.back}
        onPress={() => navigation.goBack()}
        accessibilityLabel="Quay lại"
      >
        <Ionicons name="arrow-back" size={23} color="#F97316" />
      </TouchableOpacity>
      <View style={{ flex: 1 }}>
        <Text style={s.brand}>KINGTECH SERVICE</Text>
        <Text style={s.title} numberOfLines={1}>
          Chi tiết kỹ thuật viên
        </Text>
      </View>
      <TouchableOpacity
        style={s.refresh}
        onPress={() => fetchDetail(true)}
        accessibilityLabel="Làm mới"
      >
        <Ionicons name="refresh-outline" size={22} color="#64748B" />
      </TouchableOpacity>
    </View>
  );
  if (loading && !techData)
    return (
      <SafeAreaView edges={["top"]} style={s.container}>
        {renderHeader()}
        <View style={s.center}>
          <ActivityIndicator size="large" color="#F97316" />
          <Text style={s.message}>Đang tải thông tin...</Text>
        </View>
      </SafeAreaView>
    );
  if (!techData)
    return (
      <SafeAreaView edges={["top"]} style={s.container}>
        {renderHeader()}
        <View style={s.center}>
          <View style={s.errorIcon}>
            <Ionicons name="alert-circle-outline" size={40} color="#F97316" />
          </View>
          <Text style={s.message}>
            {error || "Không có dữ liệu kỹ thuật viên"}
          </Text>
          <TouchableOpacity style={s.retry} onPress={() => fetchDetail()}>
            <Text style={{ color: "#fff", fontWeight: "700" }}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  const isOnline = getOnlineStatus(techData);
  const avatar = techData.avatarBase64
    ? techData.avatarBase64.startsWith("data:image")
      ? techData.avatarBase64
      : `data:image/jpeg;base64,${techData.avatarBase64}`
    : null;
  return (
    <SafeAreaView edges={["top"]} style={s.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      {renderHeader()}
      <View style={s.body}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={s.scroll}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchDetail(true)}
              colors={["#F97316"]}
              tintColor="#F97316"
            />
          }
        >
          <ProfileInfo
            name={techData.full_name}
            avatar={avatar}
            isOnline={isOnline}
            tech={techData}
          />
          <JobInfo tech={techData} />
          <Skills skills={techData.nameSkillTechnician || []} />
          <Services services={techData.technicianServiceDTOS || []} />
          <Schedule schedules={techData.technicianScheduleDTOS || []} />
          <Reviews ratings={techData.ratingDTOS || []} />
        </ScrollView>
        <View style={s.booking}>
          <BookingButton />
        </View>
      </View>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    minHeight: 76,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#FFF7ED",
    alignItems: "center",
    justifyContent: "center",
  },
  refresh: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    color: "#EA580C",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  title: { color: "#0F172A", fontSize: 18, fontWeight: "800", marginTop: 4 },
  body: { flex: 1, backgroundColor: "#F8FAFC" },
  scroll: { flexGrow: 1, padding: 16, paddingBottom: 24 },
  booking: {
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  center: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  message: {
    marginTop: 12,
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
  },
  errorIcon: {
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: "#FFF7ED",
    alignItems: "center",
    justifyContent: "center",
  },
  retry: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#F97316",
  },
});

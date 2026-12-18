import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  StatusBar,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import avatarDefault from "../../../../assets/avatar_default.jpg";

import RequestRating from "../../../Components/User/Request/RequestRating";

const COLORS = {
  primary: "#F97316",
  primaryDark: "#EA580C",
  primaryLight: "#FFF7ED",
  primaryBorder: "#FED7AA",
  background: "#F5F7FB",
  white: "#FFFFFF",
  heading: "#172033",
  text: "#334155",
  secondary: "#64748B",
  muted: "#94A3B8",
  border: "#E2E8F0",
  green: "#16A34A",
  red: "#DC2626",
};

const STATUS_CONFIG = {
  WAITING_FOR_TECHNICIAN: {
    label: "Chờ thợ",
    icon: "time-outline",
    color: "#D97706",
    background: "#FFF7ED",
  },
  SEARCHING: {
    label: "Đang tìm thợ",
    icon: "search-outline",
    color: "#D97706",
    background: "#FFF7ED",
  },
  RECEIVED: {
    label: "Đã nhận",
    icon: "checkmark-circle-outline",
    color: "#2563EB",
    background: "#EFF6FF",
  },
  RECEIVING: {
    label: "Đang sửa",
    icon: "construct-outline",
    color: "#D97706",
    background: "#FFF7ED",
  },
  COMPLETED: {
    label: "Hoàn thành",
    icon: "checkmark-done-circle-outline",
    color: "#16A34A",
    background: "#F0FDF4",
  },
  CANCEL: {
    label: "Đã hủy",
    icon: "close-circle-outline",
    color: "#DC2626",
    background: "#FEF2F2",
  },
  CANCELLED: {
    label: "Đã hủy",
    icon: "close-circle-outline",
    color: "#DC2626",
    background: "#FEF2F2",
  },
};

const normalizeStatus = (status) => {
  return String(status || "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
};

const getStatus = (status) => {
  return (
    STATUS_CONFIG[
      {
        REQUEST_CREATED: "WAITING_FOR_TECHNICIAN",
        TECHNICIAN_ACCEPTED: "RECEIVED",
        ACCEPTED: "RECEIVED",
        IN_PROGRESS: "RECEIVING",
        CANCELED: "CANCELLED",
      }[normalizeStatus(status)] || normalizeStatus(status)
    ] || {
      label: status || "Không xác định",
      icon: "help-circle-outline",
      color: COLORS.secondary,
      background: "#F1F5F9",
    }
  );
};

const formatDateTime = (date, time) => {
  if (!date) return "Chưa có lịch hẹn";

  try {
    let day, month, year;
    let hour = "00";
    let minute = "00";

    if (Array.isArray(date)) {
      [year, month, day] = date;
    } else {
      const parts = String(date).split(/[/-]/);

      if (parts.length !== 3) return String(date);

      if (String(parts[0]).length === 4) {
        [year, month, day] = parts;
      } else {
        [day, month, year] = parts;
      }
    }

    if (Array.isArray(time)) {
      hour = time[0] ?? "00";
      minute = time[1] ?? "00";
    } else if (time) {
      const parts = String(time).split(":");
      hour = parts[0] ?? "00";
      minute = parts[1] ?? "00";
    }

    const pad = (value) => String(value ?? "").padStart(2, "0");

    return `${pad(day)}/${pad(month)}/${year} lúc ${pad(hour)}:${pad(minute)}`;
  } catch (error) {
    return "Chưa có lịch hẹn";
  }
};

const getAvatar = (base64) => {
  if (!base64) return avatarDefault;

  if (typeof base64 === "string") {
    if (base64.startsWith("http") || base64.startsWith("data:image")) {
      return { uri: base64 };
    }

    return {
      uri: `data:image/jpeg;base64,${base64}`,
    };
  }

  return avatarDefault;
};

const getRequestImage = (image) => {
  if (!image) return null;

  if (typeof image === "string") {
    if (image.startsWith("http") || image.startsWith("data:image")) {
      return { uri: image };
    }

    return {
      uri: `data:image/jpeg;base64,${image}`,
    };
  }

  if (image.uri) return { uri: image.uri };

  if (image.imageBase64 || image.base64) {
    return {
      uri: `data:image/jpeg;base64,${image.imageBase64 || image.base64}`,
    };
  }

  return null;
};

const STEPS = [
  { label: "Chờ thợ", icon: "time-outline" },
  { label: "Đã nhận", icon: "checkmark-outline" },
  { label: "Đang sửa", icon: "construct-outline" },
  { label: "Hoàn thành", icon: "checkmark-done-outline" },
];
function Progress({ status }) {
  const index = ["Chờ thợ", "Đã nhận", "Đang sửa", "Hoàn thành"].indexOf(
    status.label === "Đang tìm thợ" ? "Chờ thợ" : status.label,
  );
  if (index < 0) return null;
  return (
    <View style={styles.progress}>
      {STEPS.map((step, i) => (
        <View key={step.label} style={styles.step}>
          <View style={styles.stepTrack}>
            <View
              style={[
                styles.line,
                i === 0 && styles.invisible,
                i <= index && styles.lineActive,
              ]}
            />
            <View style={[styles.dot, i <= index && styles.dotActive]}>
              <Ionicons
                name={i < index ? "checkmark" : step.icon}
                size={16}
                color={i <= index ? "#FFFFFF" : COLORS.secondary}
              />
            </View>
            <View
              style={[
                styles.line,
                i === STEPS.length - 1 && styles.invisible,
                i < index && styles.lineActive,
              ]}
            />
          </View>
          <Text style={[styles.stepLabel, i === index && styles.stepCurrent]}>
            {step.label}
          </Text>
        </View>
      ))}
    </View>
  );
}
function Detail({ icon, label, value }) {
  return (
    <View style={styles.detail}>
      <View style={styles.smallIcon}>
        <Ionicons name={icon} size={20} color={COLORS.secondary} />
      </View>
      <View style={styles.grow}>
        <Text style={styles.label}>{label}</Text>
        <Text selectable style={styles.value}>
          {value ?? "Chưa cập nhật"}
        </Text>
      </View>
    </View>
  );
}
function Person({ data, technician = false }) {
  const name = data.full_name ?? data.fullName;
  return (
    <View style={styles.person}>
      <Image source={getAvatar(data.avatarBase64)} style={styles.avatar} />
      <View style={styles.grow}>
        <Text style={styles.label}>
          {technician ? "Kỹ thuật viên" : "Khách hàng"}
        </Text>
        <Text style={styles.personName}>
          {name || (technician ? "Chưa được phân công" : "Không xác định")}
        </Text>
        {name ? (
          <>
            <Text style={styles.secondary}>
              {data.phone_number ||
                data.phoneNumber ||
                "Chưa cập nhật số điện thoại"}
            </Text>
            <Text style={styles.secondary}>
              {technician
                ? data.experience_year != null
                  ? `Kinh nghiệm: ${data.experience_year} năm`
                  : "Chưa cập nhật kinh nghiệm"
                : data.address || "Chưa cập nhật địa chỉ"}
            </Text>
          </>
        ) : technician ? (
          <Text style={styles.secondary}>
            Thông tin sẽ được cập nhật khi có thợ tiếp nhận.
          </Text>
        ) : null}
      </View>
    </View>
  );
}
export default function RequestDetailScreen({ route, navigation }) {
  const [request, setRequest] = useState(() => route?.params?.request || {});
  const raw =
    request.status_code ??
    request.statusCode ??
    request.name_status ??
    request.status;
  const status = getStatus(
    { 6: "RECEIVED", 7: "RECEIVING", 8: "COMPLETED", 14: "CANCEL" }[raw] ?? raw,
  );
  const images = useMemo(
    () =>
      (Array.isArray(request.image_request) ? request.image_request : [])
        .map(getRequestImage)
        .filter(Boolean),
    [request.image_request],
  );
  const [preview, setPreview] = useState(null);
  return (
    <SafeAreaView
      style={styles.safe}
      edges={["top", "bottom", "left", "right"]}
    >
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.back}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Quay lại"
          accessibilityRole="button"
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.heading} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Chi tiết yêu cầu</Text>
          <Text style={styles.headerSub}>KingTech Service</Text>
        </View>
        <View style={{ width: 42 }} />
      </View>
      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.heroRow}>
            <View style={styles.heroIcon}>
              <Ionicons
                name="construct-outline"
                size={28}
                color={COLORS.primaryDark}
              />
            </View>
            <View style={styles.grow}>
              <Text style={styles.label}>Dịch vụ sửa chữa</Text>
              <Text style={styles.heroTitle}>
                {request.name_service || "Chưa xác định dịch vụ"}
              </Text>
            </View>
          </View>
          <View style={styles.idBox}>
            <Text style={styles.label}>Mã yêu cầu</Text>
            <Text selectable style={styles.id}>
              {request.id_request || request.idRequest || "—"}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statusRow}>
            <Text style={styles.sectionTitle}>Trạng thái</Text>
            <View
              style={[styles.badge, { backgroundColor: status.background }]}
            >
              <Ionicons name={status.icon} size={16} color={status.color} />
              <Text style={[styles.badgeText, { color: status.color }]}>
                {status.label}
              </Text>
            </View>
          </View>
          <Progress status={status} />
        </View>
        <Text style={styles.groupTitle}>Thông tin lịch hẹn</Text>
        <View style={styles.card}>
          <Detail
            icon="calendar-outline"
            label="Thời gian dự kiến"
            value={formatDateTime(
              request.scheduled_date,
              request.scheduled_time,
            )}
          />
          <View style={styles.divider} />
          <Detail
            icon="location-outline"
            label="Địa điểm sửa chữa"
            value={request.location || "Chưa cập nhật địa điểm"}
          />
          {request.latitude != null && request.longitude != null && (
            <Text selectable style={styles.coordinates}>
              Tọa độ: {request.latitude}, {request.longitude}
            </Text>
          )}
        </View>
        <Text style={styles.groupTitle}>Nội dung yêu cầu</Text>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Mô tả sự cố</Text>
          <Text style={styles.description}>
            {request.description || "Không có mô tả chi tiết."}
          </Text>
          {images.length > 0 && (
            <>
              <View style={styles.divider} />
              <View style={styles.statusRow}>
                <Text style={styles.sectionTitle}>Ảnh đính kèm</Text>
                <Text style={styles.label}>{images.length} ảnh</Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.gallery}
              >
                {images.map((source, i) => (
                  <TouchableOpacity
                    key={i}
                    onPress={() => setPreview(source)}
                    accessibilityLabel={`Xem ảnh ${i + 1}`}
                  >
                    <Image source={source} style={styles.thumbnail} />
                    <View style={styles.zoom}>
                      <Ionicons
                        name="expand-outline"
                        size={15}
                        color="#FFFFFF"
                      />
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>
          )}
        </View>
        <Text style={styles.groupTitle}>Người liên quan</Text>
        <View style={styles.card}>
          <Person
            data={request.technicicanDTO || request.technicianDTO || {}}
            technician
          />
          <View style={styles.divider} />
          <Person data={request.customer || {}} />
        </View>
        {!!request.rating && (
          <>
            <Text style={styles.groupTitle}>Đánh giá dịch vụ</Text>
            <RequestRating
              rating={request.rating}
              onDeleted={() =>
                setRequest((old) => ({
                  ...old,
                  rating: null,
                  ratingTechnician: false,
                }))
              }
            />
          </>
        )}
      </ScrollView>
      <Modal
        visible={!!preview}
        transparent
        animationType="fade"
        onRequestClose={() => setPreview(null)}
      >
        <SafeAreaView style={styles.preview}>
          <TouchableOpacity
            style={styles.previewClose}
            onPress={() => setPreview(null)}
            accessibilityLabel="Đóng ảnh"
          >
            <Ionicons name="close" size={26} color="#FFFFFF" />
          </TouchableOpacity>
          {preview && (
            <Image
              source={preview}
              style={styles.fullImage}
              resizeMode="contain"
            />
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  back: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: { flex: 1, alignItems: "center" },
  headerTitle: { fontSize: 18, fontWeight: "800", color: COLORS.heading },
  headerSub: { fontSize: 12, color: COLORS.secondary, marginTop: 3 },
  body: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 20, gap: 12 },
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 16,
  },
  heroRow: { flexDirection: "row", alignItems: "center", gap: 13 },
  heroIcon: {
    width: 58,
    height: 58,
    borderRadius: 17,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  grow: { flex: 1, minWidth: 0 },
  heroTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.heading,
    marginTop: 4,
  },
  label: { fontSize: 12, color: COLORS.secondary, fontWeight: "500" },
  idBox: {
    marginTop: 16,
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 12,
    gap: 5,
  },
  id: { fontSize: 12, color: COLORS.text, fontWeight: "600" },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 15 },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.heading,
    flexShrink: 1,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
    flexShrink: 1,
  },
  badgeText: { fontSize: 12, fontWeight: "700", flexShrink: 1 },
  progress: { flexDirection: "row", marginTop: 20 },
  step: { flex: 1, alignItems: "center" },
  stepTrack: { flexDirection: "row", alignItems: "center", width: "100%" },
  line: { flex: 1, height: 2, backgroundColor: COLORS.border },
  lineActive: { backgroundColor: COLORS.primary },
  invisible: { opacity: 0 },
  dot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  dotActive: { backgroundColor: COLORS.primaryDark },
  stepLabel: {
    fontSize: 10,
    color: COLORS.secondary,
    textAlign: "center",
    marginTop: 7,
  },
  stepCurrent: { color: COLORS.primaryDark, fontWeight: "800" },
  groupTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.heading,
    marginTop: 5,
    marginLeft: 2,
  },
  detail: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  smallIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  value: {
    fontSize: 14,
    color: COLORS.heading,
    fontWeight: "600",
    lineHeight: 21,
    marginTop: 4,
  },
  coordinates: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 10,
    marginLeft: 52,
  },
  description: {
    fontSize: 14,
    lineHeight: 23,
    color: COLORS.text,
    marginTop: 8,
  },
  gallery: { gap: 10, paddingTop: 12 },
  thumbnail: {
    width: 124,
    height: 108,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
  },
  zoom: {
    position: "absolute",
    right: 6,
    bottom: 6,
    backgroundColor: "rgba(15,23,42,0.7)",
    padding: 6,
    borderRadius: 8,
  },
  person: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
  },
  personName: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.heading,
    marginTop: 4,
  },
  secondary: {
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.secondary,
    marginTop: 3,
  },
  preview: { flex: 1, backgroundColor: "#101827" },
  previewClose: { alignSelf: "flex-end", padding: 14 },
  fullImage: { flex: 1, width: "100%" },
});

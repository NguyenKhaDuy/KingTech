import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { apiGet, apiPut, getToken } from "../../../utils/api";
import { showToast } from "../../../utils/showToast";

const STATUS_LABELS = {
  RECEIVED: "Đã nhận",
  RECEIVING: "Đang thực hiện",
  COMPLETED: "Hoàn thành",
  CANCEL: "Đã hủy",
  CANCELLED: "Đã hủy",
};
const C = {
  white: "#FFFFFF",
  bg: "#F5F7FB",
  navy: "#172033",
  muted: "#64748B",
  border: "#E2E8F0",
  orange: "#F97316",
  pale: "#FFF7ED",
};

// Chỉ dùng tên để chọn biểu tượng/màu, KHÔNG dùng ID cố định.
const appearance = (name) => {
  const key = String(name ?? "")
    .trim()
    .toUpperCase();
  if (key === "RECEIVED")
    return { icon: "receipt-outline", color: "#2563EB", background: "#EFF6FF" };
  if (key === "RECEIVING")
    return {
      icon: "construct-outline",
      color: "#D97706",
      background: "#FFF7ED",
    };
  if (key === "COMPLETED")
    return {
      icon: "checkmark-circle-outline",
      color: "#16A34A",
      background: "#F0FDF4",
    };
  if (key === "CANCEL" || key === "CANCELLED")
    return {
      icon: "close-circle-outline",
      color: "#DC2626",
      background: "#FEF2F2",
    };
  return { icon: "ellipse-outline", color: "#64748B", background: "#F1F5F9" };
};

const getStatusValue = (value) => {
  if (value && typeof value === "object") {
    return String(
      value.id_status ??
        value.idStatus ??
        value.nameStatus ??
        value.name_status ??
        "",
    ).trim();
  }
  return String(value ?? "").trim();
};

const getErrorMessage = (e, fallback) =>
  e?.response?.data?.message ||
  e?.response?.data?.error ||
  e?.message ||
  fallback;

export default function UpdateRequestStatusScreen({ route, navigation }) {
  const { orderId, currentStatus } = route?.params || {};
  const [statusList, setStatusList] = useState([]);
  const [status, setStatus] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadStatuses = useCallback(async () => {
    setFetching(true);
    setFetchError("");
    try {
      const response = await apiGet("/status/");
      // apiGet trong dự án thường trả về response.data.
      const payload = response?.data ?? response;
      const list = Array.isArray(payload) ? payload : [];
      if (!Array.isArray(payload))
        throw new Error("API /status/ không trả về danh sách trạng thái.");

      // Chỉ hiển thị 4 trạng thái công việc; ID luôn lấy từ API.
      const allowed = new Set([
        "RECEIVED",
        "RECEIVING",
        "COMPLETED",
        "CANCEL",
        "CANCELLED",
      ]);
      const mapped = list
        .filter((item) => {
          const name = String(item?.nameStatus ?? "")
            .trim()
            .toUpperCase();
          return (
            item?.id_status != null &&
            String(item.id_status).trim() &&
            allowed.has(name)
          );
        })
        .map((item) => ({
          value: String(item.id_status),
          name: String(item.nameStatus ?? "").trim(),
          label:
            STATUS_LABELS[
              String(item.nameStatus ?? "")
                .trim()
                .toUpperCase()
            ] || item.nameStatus,
          description: String(item.description ?? ""),
          ...appearance(item.nameStatus),
        }))
        .sort((a, b) => {
          const priority = {
            RECEIVED: 0,
            RECEIVING: 1,
            COMPLETED: 2,
            CANCEL: 3,
            CANCELLED: 3,
          };
          return (
            (priority[a.name.toUpperCase()] ?? 99) -
            (priority[b.name.toUpperCase()] ?? 99)
          );
        });
      setStatusList(mapped);
    } catch (e) {
      setStatusList([]);
      setFetchError(getErrorMessage(e, "Không tải được danh sách trạng thái."));
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    loadStatuses();
  }, [loadStatuses]);

  useEffect(() => {
    const value = getStatusValue(currentStatus);
    if (!value || statusList.length === 0) {
      setStatus(null);
      return;
    }
    const match = statusList.find(
      (item) =>
        item.value === value || item.name.toUpperCase() === value.toUpperCase(),
    );
    setStatus(match?.value ?? null);
  }, [currentStatus, orderId, statusList]);

  const selectedStatus = useMemo(
    () => statusList.find((item) => item.value === status),
    [statusList, status],
  );

  const handleUpdate = async () => {
    if (loading) return;
    if (!orderId) return showToast("error", "Không tìm thấy mã yêu cầu.");
    if (!selectedStatus)
      return showToast("error", "Vui lòng chọn trạng thái hợp lệ.");
    setLoading(true);
    try {
      const token = await getToken();
      if (!token) {
        showToast(
          "error",
          "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
        );
        return;
      }
      const payload = {
        id_request: String(orderId),
        id_status: selectedStatus.value,
      };
      await apiPut("/technician/update-staus/request/", payload);
      showToast("success", "Cập nhật trạng thái thành công");
      navigation.goBack();
    } catch (e) {
      showToast(
        "error",
        getErrorMessage(e, "Cập nhật trạng thái không thành công."),
      );
    } finally {
      setLoading(false);
    }
  };

  const currentValue = getStatusValue(currentStatus);
  const current = statusList.find(
    (item) =>
      item.value === currentValue ||
      item.name.toUpperCase() === currentValue.toUpperCase(),
  );
  const disabled =
    loading || fetching || !!fetchError || !selectedStatus || !orderId;

  return (
    <SafeAreaView
      edges={["top", "bottom", "left", "right"]}
      style={styles.safe}
    >
      <StatusBar backgroundColor={C.white} barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityLabel="Quay lại"
          accessibilityRole="button"
          disabled={loading}
          onPress={() => navigation.goBack()}
          style={styles.back}
        >
          <Ionicons name="arrow-back" size={22} color={C.navy} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>Cập nhật trạng thái</Text>
          <Text style={styles.subtitle}>KingTech Service</Text>
        </View>
        <View style={{ width: 42 }} />
      </View>
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={[styles.icon, { backgroundColor: C.pale }]}>
              <Ionicons
                name="document-text-outline"
                size={24}
                color={C.orange}
              />
            </View>
            <View style={styles.flex}>
              <Text style={styles.label}>Mã yêu cầu</Text>
              <Text selectable style={styles.id}>
                #{orderId ?? "Chưa có"}
              </Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={[styles.label, styles.flex]}>Trạng thái hiện tại</Text>
            <View
              style={[
                styles.badge,
                { backgroundColor: current?.background || "#F1F5F9" },
              ]}
            >
              <Ionicons
                name={current?.icon || "time-outline"}
                size={15}
                color={current?.color || C.muted}
              />
              <Text
                style={[styles.badgeText, { color: current?.color || C.muted }]}
              >
                {current?.label ||
                  STATUS_LABELS[currentValue.toUpperCase()] ||
                  "Chưa xác định"}
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trạng thái công việc</Text>
          <Text style={styles.subtitle}>
            Chọn trạng thái phù hợp với tiến độ sửa chữa.
          </Text>
        </View>
        {fetching ? (
          <View style={styles.empty}>
            <ActivityIndicator size="large" color={C.orange} />
            <Text style={styles.subtitle}>Đang tải trạng thái...</Text>
          </View>
        ) : fetchError ? (
          <View style={styles.empty}>
            <Ionicons name="alert-circle-outline" size={34} color="#DC2626" />
            <Text style={styles.error}>{fetchError}</Text>
            <TouchableOpacity onPress={loadStatuses} style={styles.retry}>
              <Text style={styles.retryText}>Thử lại</Text>
            </TouchableOpacity>
          </View>
        ) : !statusList.length ? (
          <View style={styles.empty}>
            <Ionicons name="file-tray-outline" size={32} color={C.muted} />
            <Text style={styles.subtitle}>Chưa có trạng thái nào từ API.</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {statusList.map((item) => {
              const selected = status === item.value;
              return (
                <TouchableOpacity
                  key={item.value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected, disabled: loading }}
                  disabled={loading}
                  activeOpacity={0.8}
                  onPress={() => setStatus(item.value)}
                  style={[
                    styles.option,
                    selected && {
                      borderColor: item.color,
                      backgroundColor: item.background,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.icon,
                      { backgroundColor: selected ? C.white : item.background },
                    ]}
                  >
                    <Ionicons name={item.icon} size={24} color={item.color} />
                  </View>
                  <View style={styles.flex}>
                    <Text
                      style={[
                        styles.optionTitle,
                        selected && { color: item.color },
                      ]}
                    >
                      {item.label}
                    </Text>
                    {!!item.description && (
                      <Text style={styles.description}>{item.description}</Text>
                    )}
                  </View>
                  <Ionicons
                    name={selected ? "checkmark-circle" : "ellipse-outline"}
                    size={23}
                    color={selected ? item.color : "#CBD5E1"}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        )}
        <View style={styles.preview}>
          <Ionicons
            name="information-circle-outline"
            size={21}
            color={C.muted}
          />
          <View style={styles.flex}>
            <Text style={styles.label}>Trạng thái được chọn</Text>
            <Text
              style={[
                styles.optionTitle,
                { color: selectedStatus?.color || C.navy },
              ]}
            >
              {selectedStatus?.label || "Chưa chọn"}
            </Text>
            <Text style={styles.description}>
              Thay đổi sẽ được lưu khi bạn xác nhận cập nhật.
            </Text>
          </View>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ disabled, busy: loading }}
          disabled={disabled}
          onPress={handleUpdate}
          activeOpacity={0.85}
          style={[styles.button, disabled && styles.disabled]}
        >
          {loading ? (
            <ActivityIndicator color={C.white} />
          ) : (
            <Ionicons
              name="checkmark-circle-outline"
              size={22}
              color={C.white}
            />
          )}
          <Text style={styles.buttonText}>
            {loading ? "Đang cập nhật..." : "Xác nhận cập nhật"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.white },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    backgroundColor: C.white,
  },
  back: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: { flex: 1, alignItems: "center", paddingHorizontal: 4 },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: C.navy,
    textAlign: "center",
  },
  subtitle: { fontSize: 12, color: C.muted, lineHeight: 18, marginTop: 3 },
  content: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 16, paddingBottom: 16, gap: 16 },
  card: {
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    padding: 15,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  flex: { flex: 1, minWidth: 0 },
  icon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  label: { color: C.muted, fontSize: 12, fontWeight: "500" },
  id: { color: C.navy, fontSize: 14, fontWeight: "700", marginTop: 5 },
  divider: { height: 1, backgroundColor: C.border, marginVertical: 14 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 9,
    paddingHorizontal: 9,
    paddingVertical: 7,
    maxWidth: "60%",
  },
  badgeText: { fontSize: 11, fontWeight: "700", flexShrink: 1 },
  section: { gap: 2 },
  sectionTitle: { fontSize: 17, fontWeight: "700", color: C.navy },
  list: { gap: 10 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 13,
    minHeight: 76,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.white,
  },
  optionTitle: { color: C.navy, fontSize: 15, fontWeight: "700" },
  description: { color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },
  preview: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderRadius: 15,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
  },
  empty: {
    alignItems: "center",
    gap: 10,
    padding: 24,
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
  },
  error: { color: "#DC2626", textAlign: "center", fontSize: 13 },
  retry: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: C.pale,
  },
  retryText: { color: "#EA580C", fontWeight: "700" },
  footer: {
    backgroundColor: C.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  button: {
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: C.orange,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    paddingHorizontal: 12,
  },
  disabled: { opacity: 0.45 },
  buttonText: { color: C.white, fontSize: 15, fontWeight: "700" },
});

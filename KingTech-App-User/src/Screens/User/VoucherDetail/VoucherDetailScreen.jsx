import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { apiGet } from "../../../utils/api";

const PRIMARY = "#FF6600";
const money = (v) =>
  v == null
    ? "Không xác định"
    : new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
      }).format(Number(v));
const count = (v) => Number(v).toLocaleString("vi-VN");
const statusLabel = (v) =>
  ({
    AVAILABLE: "Khả dụng",
    ACTIVE: "Đang hoạt động",
    USED: "Đã sử dụng",
    EXPIRED: "Hết hạn",
    INACTIVE: "Ngừng hoạt động",
    DISABLED: "Vô hiệu hóa",
    UPCOMING: "Sắp diễn ra",
    ENDED: "Đã kết thúc",
  })[String(v).toUpperCase()] ||
  v ||
  "Chưa xác định";

function Info({ label, value }) {
  return (
    <View style={styles.info}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={styles.value}>{value ?? "—"}</Text>
    </View>
  );
}
function Section({ title, children }) {
  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

export default function VoucherDetailScreen({ route, navigation }) {
  const idVoucher = route?.params?.idVoucher;
  const [voucher, setVoucher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      setError("");
      setVoucher(null);
      (async () => {
        try {
          if (!idVoucher) throw new Error("Không tìm thấy ID voucher");
          const response = await apiGet(
            `/voucher/id=${encodeURIComponent(idVoucher)}`,
          );
          const data = response?.data ?? response;
          if (!data?.idVoucher)
            throw new Error(
              data?.message ||
                response?.message ||
                "Dữ liệu voucher không hợp lệ",
            );
          if (active) setVoucher(data);
        } catch (e) {
          if (active)
            setError(
              e.response?.data?.message ||
                e.message ||
                "Không tải được voucher",
            );
        } finally {
          if (active) setLoading(false);
        }
      })();
      return () => {
        active = false;
      };
    }, [idVoucher, reload]),
  );

  const max = Number(voucher?.maxUsage);
  const used = Number(voucher?.usedCount);
  const known =
    voucher?.maxUsage != null &&
    voucher?.usedCount != null &&
    Number.isFinite(max) &&
    Number.isFinite(used) &&
    max >= 0 &&
    used >= 0;
  const percent = known
    ? max === 0
      ? 100
      : Math.min(100, (used / max) * 100)
    : 0;
  const remaining = known ? Math.max(0, max - used) : null;
  const services = [
    voucher?.serviceVoucher,
    voucher?.ServiceVoucher,
    voucher?.serviceVouchers,
  ].find((items) => Array.isArray(items) && items.length > 0) ?? [];
  const available =
    voucher?.status === "AVAILABLE" && (!known || remaining > 0);
  const discountText =
    voucher?.discountValue == null
      ? "Chưa xác định"
      : `${voucher.discountValue}%`;

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.headerSafe} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityLabel="Quay lại"
          onPress={() => navigation.goBack()}
          style={styles.back}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi tiết voucher</Text>
        <Ionicons name="ticket-outline" size={24} color="#fff" />
      </View>
      </SafeAreaView>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={PRIMARY} />
          <Text style={styles.muted}>Đang tải voucher...</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={42} color={PRIMARY} />
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => setReload((n) => n + 1)}
          >
            <Text style={styles.buttonText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      ) : (
        voucher && (
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={loading}
                onRefresh={() => setReload((n) => n + 1)}
                colors={[PRIMARY]}
              />
            }
          >
            <View style={styles.card}>
              <View style={styles.hero}>
                <View style={styles.ticket}>
                  <Ionicons name="ticket-outline" size={36} color="#fff" />
                  <Text style={styles.buttonText}>KingTech</Text>
                </View>
                <View style={styles.heroBody}>
                  <Text style={styles.discount}>Giảm {discountText}</Text>
                  <Text selectable style={styles.code}>
                    {voucher.code || "—"}
                  </Text>
                  <Text style={styles.muted}>{voucher.name || "—"}</Text>
                  <Text
                    style={{
                      color: available ? "#16A34A" : "#DC2626",
                      fontWeight: "600",
                    }}
                  >
                    {known && remaining === 0
                      ? "Đã hết lượt"
                      : statusLabel(voucher.status)}
                  </Text>
                </View>
              </View>
              <View style={styles.line} />
              <View style={styles.info}>
                <Text style={styles.sectionTitle}>Lượt sử dụng</Text>
                <Text style={styles.orange}>
                  {known ? `${Math.floor(percent)}%` : "—"}
                </Text>
              </View>
              {known ? (
                <>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${percent}%` }]} />
                  </View>
                  <View style={styles.info}>
                    <Text style={styles.orange}>
                      {remaining === 0
                        ? "Đã hết lượt"
                        : percent >= 80
                          ? "Đang hết nhanh"
                          : `Đã dùng ${Math.floor(percent)}%`}
                    </Text>
                    <Text style={styles.muted}>
                      Còn {count(remaining)} lượt
                    </Text>
                  </View>
                  <Text style={styles.muted}>
                    Đã sử dụng {count(used)}/{count(max)} lượt
                  </Text>
                </>
              ) : (
                <Text style={styles.muted}>
                  Chưa có thông tin giới hạn sử dụng
                </Text>
              )}
            </View>
            <Section title="Thời gian áp dụng">
              <Info label="Ngày bắt đầu" value={voucher.startDate} />
              <Info label="Ngày kết thúc" value={voucher.endDate} />
              <Info
                label="Trạng thái chương trình"
                value={statusLabel(voucher.promotionStatus)}
              />
            </Section>
            <Section title="Dịch vụ áp dụng">
              {services.length > 0 ? (
                <>
                  <Text style={styles.muted}>
                    Áp dụng cho {services.length} dịch vụ sau:
                  </Text>
                  {services.map((service, index) => (
                    <View
                      key={`${service?.idService ?? "service"}-${index}`}
                      style={styles.service}
                    >
                      <View style={styles.serviceIcon}>
                        <Ionicons name="construct-outline" size={20} color={PRIMARY} />
                      </View>
                      <Text style={styles.serviceText}>
                        {service?.serviceName?.trim() || "Dịch vụ chưa có tên"}
                      </Text>
                      <Ionicons name="checkmark-circle" size={21} color="#16A34A" />
                    </View>
                  ))}
                </>
              ) : (
                <Text style={styles.muted}>
                  Chưa có thông tin dịch vụ áp dụng.
                </Text>
              )}
            </Section>
            <Section title="Điều kiện sử dụng">
              <Info label="Mức giảm" value={discountText} />
              <Info label="Giảm tối đa" value={money(voucher.maxDiscount)} />
              <Info
                label="Đơn tối thiểu"
                value={money(voucher.minOrderValue)}
              />
              <Text style={styles.muted}>
                Voucher phải còn hiệu lực, còn lượt sử dụng và đáp ứng điều kiện
                của chương trình. Hệ thống sẽ xác minh khi thanh toán.
              </Text>
            </Section>
            <Section title="Thông tin voucher">
              <Info label="Mã voucher" value={voucher.code} />
              <Info label="Ngày tạo" value={voucher.created_at} />
              <Info label="Cập nhật" value={voucher.updated_at} />
            </Section>
          </ScrollView>
        )
      )}
      <SafeAreaView style={styles.footerSafe} edges={["bottom", "left", "right"]}>
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Quay lại</Text>
        </TouchableOpacity>
      </View>
      </SafeAreaView>
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  headerSafe: { backgroundColor: PRIMARY },
  footerSafe: { backgroundColor: "#FFFFFF" },
  scroll: { flex: 1, backgroundColor: "#F5F6FA" },
  header: { flexDirection: "row", alignItems: "center", padding: 16, gap: 12 },
  back: { padding: 4 },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    color: "#fff",
    fontSize: 19,
    fontWeight: "700",
  },
  content: { padding: 16, gap: 14, backgroundColor: "#F5F6FA", flexGrow: 1 },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 16, gap: 12 },
  hero: { flexDirection: "row", alignItems: "center", gap: 14 },
  ticket: {
    width: 90,
    minHeight: 106,
    backgroundColor: PRIMARY,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  heroBody: { flex: 1, gap: 5 },
  discount: { fontSize: 25, fontWeight: "800", color: PRIMARY },
  code: { fontSize: 17, fontWeight: "700", color: "#1E293B" },
  muted: { color: "#64748B", fontSize: 13, lineHeight: 20 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#1E293B" },
  line: { height: 1, backgroundColor: "#E2E8F0" },
  info: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  value: {
    flexShrink: 1,
    textAlign: "right",
    fontSize: 13,
    color: "#334155",
    fontWeight: "600",
  },
  orange: { color: PRIMARY, fontWeight: "600", fontSize: 13 },
  track: {
    height: 7,
    borderRadius: 8,
    backgroundColor: "#E5E7EB",
    overflow: "hidden",
  },
  fill: { height: "100%", backgroundColor: PRIMARY, borderRadius: 8 },
  service: { flexDirection: "row", alignItems: "center", gap: 10, padding: 10, backgroundColor: "#F8FAFC", borderRadius: 10 },
  serviceIcon: { width: 36, height: 36, borderRadius: 9, backgroundColor: "#FFF0E6", alignItems: "center", justifyContent: "center" },
  serviceText: { flex: 1, color: "#334155", fontSize: 14 },
  center: {
    flex: 1,
    backgroundColor: "#F5F6FA",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 14,
  },
  error: { color: "#DC2626", textAlign: "center" },
  footer: { backgroundColor: "#fff", padding: 16 },
  button: {
    backgroundColor: PRIMARY,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});

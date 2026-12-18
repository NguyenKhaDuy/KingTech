import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

import { apiGet } from "../../../utils/api";

const COLORS = {
  primary: "#F97316",
  primaryDark: "#EA580C",
  primaryLight: "#FFF7ED",
  background: "#F5F7FB",
  white: "#FFFFFF",
  text: "#172033",
  secondary: "#64748B",
  muted: "#94A3B8",
  border: "#E9EDF3",
  green: "#16A34A",
  greenLight: "#EAF8EF",
  red: "#DC2626",
  redLight: "#FEF2F2",
  blue: "#2563EB",
  blueLight: "#EFF6FF",
};

const formatMoney = (value) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "0 ₫";

  return `${amount.toLocaleString("vi-VN")} ₫`;
};

const formatDate = (value) => {
  if (!value) return "Chưa thanh toán";

  if (Array.isArray(value)) {
    const [year, month, day, hour, minute] = value;

    const pad = (n) => String(n ?? 0).padStart(2, "0");

    return `${pad(day)}/${pad(month)}/${year} ${pad(hour)}:${pad(minute)}`;
  }

  const text = String(value).trim();

  // dd-MM-yyyy HH:mm:ss
  if (/^\d{2}-\d{2}-\d{4}/.test(text)) {
    const [date, time] = text.split(" ");
    const [day, month, year] = date.split("-");

    return time
      ? `${day}/${month}/${year} ${time.slice(0, 5)}`
      : `${day}/${month}/${year}`;
  }

  // yyyy-MM-dd hoặc ISO
  const date = new Date(text);

  if (Number.isNaN(date.getTime())) return text;

  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatus = (value) => {
  const status = String(value ?? "")
    .trim()
    .toUpperCase();

  if (["UNPAID", "CHƯA THANH TOÁN"].includes(status)) {
    return {
      label: "Chưa thanh toán",
      color: COLORS.red,
      background: COLORS.redLight,
      icon: "close-circle",
      isPaid: false,
    };
  }

  if (["PAID", "SUCCESS", "COMPLETED", "ĐÃ THANH TOÁN"].includes(status)) {
    return {
      label: "Đã thanh toán",
      color: COLORS.green,
      background: COLORS.greenLight,
      icon: "checkmark-circle",
      isPaid: true,
    };
  }

  if (["CANCEL", "CANCELLED", "CANCELED"].includes(status)) {
    return {
      label: "Đã hủy",
      color: COLORS.red,
      background: COLORS.redLight,
      icon: "close-circle",
      isPaid: false,
    };
  }

  if (status === "FAILED") {
    return {
      label: "Thanh toán thất bại",
      color: COLORS.red,
      background: COLORS.redLight,
      icon: "close-circle",
      isPaid: false,
    };
  }

  if (["PENDING", "PROCESSING"].includes(status)) {
    return {
      label: "Đang xử lý",
      color: COLORS.blue,
      background: COLORS.blueLight,
      icon: "time",
      isPaid: false,
    };
  }

  return {
    label: status || "Chưa xác định",
    color: COLORS.primaryDark,
    background: COLORS.primaryLight,
    icon: "time-outline",
    isPaid: false,
  };
};

const normalizeInvoice = (data, invoiceId) => {
  const raw = data || {};

  const details =
    raw.detailInvoiceDTOS ??
    raw.detail_invoice_dtos ??
    raw.details ??
    raw.detailInvoices ??
    raw.invoiceDetails ??
    [];

  const detailInvoiceDTOS = Array.isArray(details)
    ? details.map((item, index) => {
        const quantity = Number(item.quantity ?? 0);
        const price = Number(item.price ?? 0);

        return {
          id: item.id_detail_invoice ?? item.idDetailInvoice ?? String(index),

          name: item.name ?? "Vật tư chưa có tên",
          quantity,
          price,

          total_price: Number(
            item.total_price ?? item.totalPrice ?? quantity * price,
          ),
        };
      })
    : [];

  const totalDetails = detailInvoiceDTOS.reduce(
    (sum, item) => sum + item.total_price,
    0,
  );

  const paymentMethod =
    raw.payment_method?.name_method ??
    raw.payment_method?.name ??
    raw.paymentMethod?.name_method ??
    raw.paymentMethod?.name ??
    raw.name_method ??
    (typeof raw.payment_method === "string" ? raw.payment_method : null) ??
    "Chưa xác định";

  return {
    id_invoices:
      raw.id_invoices ?? raw.id_invoice ?? raw.idInvoices ?? invoiceId,

    name_status:
      raw.name_status ??
      raw.status_name ??
      raw.status?.name_status ??
      raw.status?.name ??
      raw.status_code ??
      raw.nameStatus ??
      (typeof raw.status === "string" ? raw.status : null) ??
      "",

    paid_at: raw.paid_at ?? raw.paidAt ?? null,

    payment_method: paymentMethod,

    total_amount: Number(raw.total_amount ?? raw.totalAmount ?? totalDetails),

    detailInvoiceDTOS,
  };
};

export default function InvoiceDetailTechScreen({ route, navigation }) {
  const invoiceId =
    route.params?.invoiceId ??
    route.params?.id_invoice ??
    route.params?.id_invoices;

  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchInvoice = useCallback(
    async (isRefresh = false) => {
      if (!invoiceId) {
        setError("Không tìm thấy mã hóa đơn.");
        setLoading(false);
        setRefreshing(false);
        return;
      }

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await apiGet(
          `/invoices/id-invoice=${encodeURIComponent(String(invoiceId))}`,
        );

        // Hỗ trợ cả DataDTO và dữ liệu đã được unwrap
        const result = response?.data?.data ?? response?.data ?? response;

        if (!result || Array.isArray(result)) {
          throw new Error("Dữ liệu chi tiết hóa đơn không hợp lệ.");
        }

        const normalized = normalizeInvoice(result, invoiceId);

        setInvoice(normalized);
      } catch (err) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          "Không thể tải chi tiết hóa đơn.";

        setError(message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [invoiceId],
  );

  useFocusEffect(
    useCallback(() => {
      fetchInvoice();
    }, [fetchInvoice]),
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
        activeOpacity={0.7}
      >
        <Ionicons name="arrow-back" size={22} color={COLORS.text} />
      </TouchableOpacity>

      <View style={styles.headerTitleContainer}>
        <Text style={styles.headerTitle}>Chi tiết hóa đơn</Text>

        <Text style={styles.headerSubtitle}>Thông tin thanh toán</Text>
      </View>

      <View style={styles.headerRight}>
        <Ionicons name="receipt-outline" size={22} color={COLORS.primary} />
      </View>
    </View>
  );

  if (loading && !invoice) {
    return (
      <SafeAreaView edges={["top", "bottom"]} style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

        {renderHeader()}

        <View style={styles.centerBox}>
          <View style={styles.loadingIcon}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>

          <Text style={styles.loadingTitle}>Đang tải hóa đơn</Text>

          <Text style={styles.loadingDescription}>
            Vui lòng chờ trong giây lát...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !invoice) {
    return (
      <SafeAreaView edges={["top", "bottom"]} style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

        {renderHeader()}

        <View style={styles.centerBox}>
          <View style={styles.errorIcon}>
            <Ionicons
              name="alert-circle-outline"
              size={44}
              color={COLORS.red}
            />
          </View>

          <Text style={styles.errorTitle}>Không thể tải hóa đơn</Text>

          <Text style={styles.errorDescription}>{error}</Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => fetchInvoice()}
            activeOpacity={0.8}
          >
            <Ionicons name="refresh-outline" size={18} color={COLORS.white} />

            <Text style={styles.retryText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!invoice) return null;

  const status = getStatus(invoice.name_status);

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {renderHeader()}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchInvoice(true)}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      >
        <View style={styles.overviewCard}>
          <View style={styles.overviewTop}>
            <View style={styles.receiptIcon}>
              <Ionicons name="receipt" size={27} color={COLORS.primary} />
            </View>

            <View style={styles.overviewTitleContainer}>
              <Text style={styles.overviewTitle}>Hóa đơn dịch vụ</Text>

              <Text style={styles.overviewSubtitle}>
                Chi tiết hóa đơn thanh toán
              </Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                { backgroundColor: status.background },
              ]}
            >
              <Ionicons name={status.icon} size={14} color={status.color} />

              <Text style={[styles.statusText, { color: status.color }]}>
                {status.label}
              </Text>
            </View>
          </View>

          <View style={styles.overviewDivider} />

          <Text style={styles.invoiceIdLabel}>MÃ HÓA ĐƠN</Text>

          <Text style={styles.invoiceId}>#{invoice.id_invoices}</Text>

          <View style={styles.amountContainer}>
            <Text style={styles.amountLabel}>Tổng thanh toán</Text>

            <Text style={styles.amount}>
              {formatMoney(invoice.total_amount)}
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View style={styles.sectionIcon}>
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={COLORS.primary}
            />
          </View>

          <Text style={styles.sectionTitle}>Thông tin thanh toán</Text>
        </View>

        <View style={styles.infoCard}>
          <InfoRow
            icon="receipt-outline"
            label="Mã hóa đơn"
            value={`#${invoice.id_invoices}`}
          />

          <View style={styles.rowDivider} />

          <InfoRow
            icon="calendar-outline"
            label="Ngày thanh toán"
            value={
              status.isPaid
                ? invoice.paid_at
                  ? formatDate(invoice.paid_at)
                  : "Chưa cập nhật"
                : status.label === "Chưa xác định"
                  ? "Chưa xác định"
                  : "Chưa thanh toán"
            }
            valueColor={status.isPaid ? COLORS.text : status.color}
          />

          <View style={styles.rowDivider} />

          <InfoRow
            icon="card-outline"
            label="Phương thức"
            value={invoice.payment_method}
          />

          <View style={styles.rowDivider} />

          <View style={styles.infoRow}>
            <View style={styles.infoLeft}>
              <Ionicons
                name="shield-checkmark-outline"
                size={18}
                color={COLORS.secondary}
              />

              <Text style={styles.infoLabel}>Trạng thái</Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: status.background,
                },
              ]}
            >
              <Text style={[styles.statusText, { color: status.color }]}>
                {status.label}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View style={styles.sectionIcon}>
            <Ionicons name="list-outline" size={20} color={COLORS.primary} />
          </View>

          <Text style={styles.sectionTitle}>Chi tiết vật tư và dịch vụ</Text>

          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {invoice.detailInvoiceDTOS.length}
            </Text>
          </View>
        </View>

        {invoice.detailInvoiceDTOS.length > 0 ? (
          invoice.detailInvoiceDTOS.map((item, index) => (
            <View key={`${item.id}-${index}`} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <View style={styles.itemNumber}>
                  <Text style={styles.itemNumberText}>
                    {String(index + 1).padStart(2, "0")}
                  </Text>
                </View>

                <View style={styles.itemNameContainer}>
                  <Text style={styles.itemName}>{item.name}</Text>

                  <Text style={styles.itemSubtitle}>Vật tư / dịch vụ</Text>
                </View>
              </View>

              <View style={styles.itemInfo}>
                <View style={styles.itemInfoBox}>
                  <Text style={styles.itemInfoLabel}>Số lượng</Text>

                  <Text style={styles.itemInfoValue}>{item.quantity}</Text>
                </View>

                <View style={styles.itemInfoBox}>
                  <Text style={styles.itemInfoLabel}>Đơn giá</Text>

                  <Text style={styles.itemInfoValue}>
                    {formatMoney(item.price)}
                  </Text>
                </View>
              </View>

              <View style={styles.itemTotal}>
                <Text style={styles.itemTotalLabel}>Thành tiền</Text>

                <Text style={styles.itemTotalValue}>
                  {formatMoney(item.total_price)}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyBox}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="document-text-outline"
                size={35}
                color={COLORS.muted}
              />
            </View>

            <Text style={styles.emptyTitle}>Chưa có chi tiết hóa đơn</Text>

            <Text style={styles.emptyDescription}>
              Danh sách vật tư và dịch vụ chưa được cập nhật.
            </Text>
          </View>
        )}

        <View style={styles.totalCard}>
          <View style={styles.totalHeader}>
            <View style={styles.totalIcon}>
              <Ionicons
                name="wallet-outline"
                size={23}
                color={COLORS.primary}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.totalTitle}>Tổng giá trị hóa đơn</Text>

              <Text style={styles.totalSubtitle}>
                Bao gồm tất cả vật tư và dịch vụ
              </Text>
            </View>
          </View>

          <View style={styles.totalDivider} />

          <View style={styles.totalBottom}>
            <Text style={styles.totalLabel}>Tổng cộng</Text>

            <Text style={styles.totalPrice}>
              {formatMoney(invoice.total_amount)}
            </Text>
          </View>

          <View
            style={[
              styles.paymentStatus,
              { backgroundColor: status.background },
            ]}
          >
            <Ionicons name={status.icon} size={17} color={status.color} />

            <Text style={[styles.paymentStatusText, { color: status.color }]}>
              {status.label}
            </Text>
          </View>
        </View>

        {error ? (
          <View style={styles.inlineError}>
            <Ionicons
              name="alert-circle-outline"
              size={18}
              color={COLORS.red}
            />

            <Text style={styles.inlineErrorText}>{error}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.85}
        >
          <Ionicons name="arrow-back" size={18} color={COLORS.white} />

          <Text style={styles.closeButtonText}>Quay lại</Text>
        </TouchableOpacity>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ icon, label, value, valueColor = COLORS.text }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoLeft}>
        <Ionicons name={icon} size={18} color={COLORS.secondary} />

        <Text style={styles.infoLabel}>{label}</Text>
      </View>

      <Text style={[styles.infoValue, { color: valueColor }]}>
        {value || "-"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // HEADER
  header: {
    height: 68,
    backgroundColor: COLORS.white,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,

    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#F3F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitleContainer: {
    flex: 1,
    marginLeft: 13,
  },

  headerTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
  },

  headerSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 3,
  },

  headerRight: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  // SCROLL
  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,

    // Chừa không gian cho BottomTab nổi
    paddingBottom: 20,
  },

  // CENTER
  centerBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 25,
    backgroundColor: COLORS.background,
  },

  loadingIcon: {
    width: 75,
    height: 75,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 18,
  },

  loadingDescription: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 7,
  },

  // ERROR
  errorIcon: {
    width: 85,
    height: 85,
    borderRadius: 26,
    backgroundColor: COLORS.redLight,
    alignItems: "center",
    justifyContent: "center",
  },

  errorTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 18,
  },

  errorDescription: {
    fontSize: 13,
    color: COLORS.secondary,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 9,
  },

  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 22,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 13,
  },

  retryText: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.white,
  },

  // OVERVIEW
  overviewCard: {
    backgroundColor: COLORS.white,
    padding: 17,
    borderRadius: 21,
    marginBottom: 25,

    borderWidth: 1,
    borderColor: COLORS.border,

    shadowColor: "#172033",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.04,
    shadowRadius: 9,
    elevation: 2,
  },

  overviewTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  receiptIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 11,
  },

  overviewTitleContainer: {
    flex: 1,
    minWidth: 0,
  },

  overviewTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.text,
  },

  overviewSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 4,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 10,
    flexShrink: 0,
    marginTop: 10
  },

  statusText: {
    fontSize: 10,
    fontWeight: "800",
  },

  overviewDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 17,
  },

  invoiceIdLabel: {
    fontSize: 10,
    color: COLORS.muted,
    fontWeight: "700",
    letterSpacing: 1,
  },

  invoiceId: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.text,
    marginTop: 6,
  },

  amountContainer: {
    backgroundColor: COLORS.primaryLight,
    padding: 15,
    borderRadius: 15,
    marginTop: 16,
  },

  amountLabel: {
    fontSize: 12,
    color: COLORS.secondary,
    fontWeight: "600",
  },

  amount: {
    fontSize: 25,
    fontWeight: "900",
    color: COLORS.primaryDark,
    marginTop: 7,
  },

  // SECTION
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
    gap: 8,
  },

  sectionIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  sectionTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.text,
  },

  countBadge: {
    minWidth: 26,
    height: 26,
    paddingHorizontal: 7,
    borderRadius: 9,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  countText: {
    color: COLORS.primaryDark,
    fontSize: 11,
    fontWeight: "800",
  },

  // INFORMATION
  infoCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 25,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 43,
    gap: 10,
  },

  infoLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    flexShrink: 0,
  },

  infoLabel: {
    fontSize: 12,
    color: COLORS.secondary,
    fontWeight: "500",
  },

  infoValue: {
    flex: 1,
    textAlign: "right",
    fontSize: 12,
    fontWeight: "700",
  },

  rowDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  // ITEM
  itemCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  itemHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  itemNumber: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 11,
  },

  itemNumberText: {
    color: COLORS.primaryDark,
    fontSize: 12,
    fontWeight: "900",
  },

  itemNameContainer: {
    flex: 1,
  },

  itemName: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
  },

  itemSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 4,
  },

  itemInfo: {
    flexDirection: "row",
    backgroundColor: "#F7F8FA",
    padding: 12,
    borderRadius: 12,
    marginTop: 14,
  },

  itemInfoBox: {
    flex: 1,
  },

  itemInfoLabel: {
    fontSize: 11,
    color: COLORS.muted,
  },

  itemInfoValue: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: "700",
    marginTop: 6,
  },

  itemTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: COLORS.border,
    marginTop: 13,
    paddingTop: 13,
  },

  itemTotalLabel: {
    fontSize: 12,
    color: COLORS.secondary,
    fontWeight: "600",
  },

  itemTotalValue: {
    fontSize: 15,
    fontWeight: "900",
    color: COLORS.primaryDark,
  },

  // EMPTY
  emptyBox: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 25,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  emptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 12,
  },

  emptyDescription: {
    fontSize: 12,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 19,
  },

  // TOTAL
  totalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 17,
    marginTop: 15,
    borderWidth: 1,
    borderColor: "#FED7AA",

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },

  totalHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  totalIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 11,
  },

  totalTitle: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: "800",
  },

  totalSubtitle: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 4,
  },

  totalDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 15,
  },

  totalBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },

  totalLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.text,
  },

  totalPrice: {
    fontSize: 21,
    fontWeight: "900",
    color: COLORS.primaryDark,
  },

  paymentStatus: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 7,
    marginTop: 15,
  },

  paymentStatusText: {
    fontSize: 11,
    fontWeight: "800",
  },

  // INLINE ERROR
  inlineError: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.redLight,
    borderRadius: 12,
    padding: 12,
    marginTop: 15,
    gap: 8,
  },

  inlineErrorText: {
    flex: 1,
    color: COLORS.red,
    fontSize: 12,
  },

  // BUTTON
  closeButton: {
    height: 52,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 23,

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 7,
    elevation: 4,
  },

  closeButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },

  // IMPORTANT: SPACE ABOVE BOTTOM TAB
  bottomSpace: {
    height: 30,
  },
});

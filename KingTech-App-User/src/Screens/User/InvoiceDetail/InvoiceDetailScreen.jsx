import React, { useEffect, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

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

const formatMoney = (value) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
};

const formatDate = (date) => {
  if (!date) return "Chưa thanh toán";

  const pad = (n) => String(n).padStart(2, "0");

  if (Array.isArray(date)) {
    const [year, month, day] = date;
    return `${pad(day)}/${pad(month)}/${year}`;
  }

  if (typeof date === "string") {
    if (/^\d{2}-\d{2}-\d{4}$/.test(date)) {
      return date.replace(/-/g, "/");
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      const [year, month, day] = date.split("-");
      return `${day}/${month}/${year}`;
    }

    return date;
  }

  return "—";
};

const getStatusInfo = (status) => {
  switch (String(status || "").toUpperCase()) {
    case "PAID":
      return {
        label: "Đã thanh toán",
        color: "#16A34A",
        background: "#DCFCE7",
        icon: "checkmark-circle-outline",
      };

    case "UNPAID":
      return {
        label: "Chưa thanh toán",
        color: "#D97706",
        background: "#FEF3C7",
        icon: "time-outline",
      };

    case "CANCEL":
    case "CANCELLED":
    case "CANCELED":
      return {
        label: "Đã hủy",
        color: "#DC2626",
        background: "#FEE2E2",
        icon: "close-circle-outline",
      };

    default:
      return {
        label: status || "Không xác định",
        color: "#64748B",
        background: "#F1F5F9",
        icon: "information-circle-outline",
      };
  }
};

const getPaymentMethod = (bill) => {
  const code = String(bill?.code || "").toUpperCase();

  switch (code) {
    case "KINGTECH_PAY":
    case "KNGTECH_PAY":
      return "KingTech Pay";

    case "VNPAY":
      return "VNPay";

    case "CASH":
      return "Tiền mặt";

    default:
      return bill?.payment_method || "Chưa xác định";
  }
};

function Info({ icon, label, value }) {
  return (
    <View style={s.info}>
      <View style={s.icon}>
        <Ionicons name={icon} size={19} color={COLORS.secondary} />
      </View>
      <View style={s.flex}>
        <Text style={s.label}>{label}</Text>
        <Text style={s.value}>{value || "—"}</Text>
      </View>
    </View>
  );
}
function Section({ title, children, count }) {
  return (
    <View style={s.section}>
      <View style={s.row}>
        <Text style={s.sectionTitle}>{title}</Text>
        {count != null && <Text style={s.label}>{count} mục</Text>}
      </View>
      <View style={s.card}>{children}</View>
    </View>
  );
}
function MoneyRow({ label, value, discount }) {
  return (
    <View style={s.moneyRow}>
      <Text style={s.label}>{label}</Text>
      <Text style={[s.value, discount && { color: COLORS.green }]}>
        {discount && value > 0 ? "−" : ""}
        {formatMoney(value)}
      </Text>
    </View>
  );
}
export default function InvoiceDetailScreen({ route, navigation }) {
  const bill = route?.params?.bill;

  // Ẩn BottomTab khi mở màn hình chi tiết hóa đơn.
  // Khôi phục hiển thị khi rời màn hình.
  useEffect(() => {
    const parent = navigation.getParent();

    parent?.setOptions({
      tabBarStyle: { display: "none" },
    });

    return () => {
      parent?.setOptions({
        tabBarStyle: undefined,
      });
    };
  }, [navigation]);

  const details = useMemo(() => {
    return Array.isArray(bill?.detailInvoiceDTOS) ? bill.detailInvoiceDTOS : [];
  }, [bill]);

  const totalAmount = useMemo(() => {
    const calculatedTotal = details.reduce(
      (sum, item) =>
        sum + (Number(item.quantity) || 0) * (Number(item.price) || 0),
      0,
    );

    return Math.max(0, Number(bill?.total_amount ?? calculatedTotal) || 0);
  }, [bill, details]);

  const totalDiscount = Math.min(
    totalAmount,
    Math.max(0, Number(bill?.total_discount) || 0),
  );

  const finalAmount = totalAmount - totalDiscount;

  const voucherCode = String(bill?.voucherCode ?? "").trim();

  const statusInfo = getStatusInfo(bill?.name_status);

  const isPaid = String(bill?.name_status || "").toUpperCase() === "PAID";

  const closeScreen = () => navigation.goBack();

  const cancelled = ["CANCEL", "CANCELLED", "CANCELED"].includes(
    String(bill?.name_status || "").toUpperCase(),
  );
  const amountLabel = isPaid
    ? "Đã thanh toán"
    : cancelled
      ? "Giá trị hóa đơn đã hủy"
      : String(bill?.name_status || "").toUpperCase() === "UNPAID"
        ? "Cần thanh toán"
        : "Giá trị hóa đơn";
  return (
    <SafeAreaView style={s.safe} edges={["top", "bottom", "left", "right"]}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
      <View style={s.header}>
        <TouchableOpacity
          style={s.back}
          onPress={closeScreen}
          accessibilityLabel="Quay lại"
          accessibilityRole="button"
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.heading} />
        </TouchableOpacity>
        <View style={s.headerCenter}>
          <Text style={s.headerTitle}>Chi tiết hóa đơn</Text>
          <Text style={s.label}>KingTech Service</Text>
        </View>
        <View style={s.backSpace} />
      </View>
      {!bill ? (
        <View style={s.empty}>
          <Ionicons name="receipt-outline" size={48} color={COLORS.primary} />
          <Text style={s.sectionTitle}>Không tìm thấy hóa đơn</Text>
          <Text style={s.label}>Thông tin hóa đơn hiện không khả dụng.</Text>
        </View>
      ) : (
        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.hero}>
            <View style={s.row}>
              <View style={s.heroIcon}>
                <Ionicons
                  name="receipt-outline"
                  size={25}
                  color={COLORS.primaryDark}
                />
              </View>
              <View
                style={[s.badge, { backgroundColor: statusInfo.background }]}
              >
                <Ionicons
                  name={statusInfo.icon}
                  size={16}
                  color={statusInfo.color}
                />
                <Text style={[s.badgeText, { color: statusInfo.color }]}>
                  {statusInfo.label}
                </Text>
              </View>
            </View>
            <Text style={s.heroLabel}>{amountLabel}</Text>
            <Text style={s.heroAmount} adjustsFontSizeToFit numberOfLines={1}>
              {formatMoney(finalAmount)}
            </Text>
            <View style={s.heroDivider} />
            <Text style={s.heroLabel}>Mã hóa đơn</Text>
            <Text selectable style={s.heroId}>
              {bill.id_invoices || "—"}
            </Text>
          </View>
          <Section title="Thông tin hóa đơn">
            <Info
              icon="person-outline"
              label="Kỹ thuật viên"
              value={bill.name_tech}
            />
            <View style={s.divider} />
            <Info
              icon="calendar-outline"
              label="Ngày thanh toán"
              value={formatDate(bill.paid_at)}
            />
            <View style={s.divider} />
            <Info
              icon="wallet-outline"
              label="Phương thức thanh toán"
              value={getPaymentMethod(bill)}
            />
          </Section>
          <Section title="Chi tiết dịch vụ" count={details.length}>
            {details.length ? (
              details.map((item, index) => (
                <View key={index} style={[s.item, index > 0 && s.itemBorder]}>
                  <View style={s.itemNumber}>
                    <Text style={s.itemNumberText}>
                      {String(index + 1).padStart(2, "0")}
                    </Text>
                  </View>
                  <View style={s.flex}>
                    <Text style={s.value}>{item.name || "Chưa có tên"}</Text>
                    <Text style={s.label}>
                      {Number(item.quantity) || 0} × {formatMoney(item.price)}
                    </Text>
                  </View>
                  <Text style={s.itemAmount}>
                    {formatMoney(
                      (Number(item.quantity) || 0) * (Number(item.price) || 0),
                    )}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={s.emptyDetails}>Không có chi tiết dịch vụ</Text>
            )}
          </Section>
          <Section title="Ưu đãi & voucher">
            <View style={s.voucher}>
              <View style={s.icon}>
                <Ionicons
                  name="ticket-outline"
                  size={22}
                  color={COLORS.primaryDark}
                />
              </View>
              <View style={s.flex}>
                <Text style={s.value}>
                  {voucherCode ||
                    (totalDiscount > 0
                      ? "Ưu đãi giảm giá"
                      : "Không sử dụng voucher")}
                </Text>
                <Text style={s.label}>
                  {voucherCode || totalDiscount > 0
                    ? isPaid
                      ? "Voucher đã áp dụng"
                      : "Voucher áp dụng"
                    : "Không áp dụng mã giảm giá"}
                </Text>
              </View>
              {totalDiscount > 0 && (
                <Text style={s.discount}>−{formatMoney(totalDiscount)}</Text>
              )}
            </View>
          </Section>
          <Section title="Tổng kết thanh toán">
            <MoneyRow label="Tổng tiền hóa đơn" value={totalAmount} />
            <MoneyRow label="Giảm giá voucher" value={totalDiscount} discount />
            <View style={s.dashed} />
            <View style={s.moneyRow}>
              <Text style={s.totalLabel}>{amountLabel}</Text>
              <Text style={s.totalAmount}>{formatMoney(finalAmount)}</Text>
            </View>
            {totalDiscount > 0 && (
              <View style={s.saving}>
                <Ionicons name="gift-outline" size={18} color={COLORS.green} />
                <Text style={s.savingText}>
                  Tiết kiệm {formatMoney(totalDiscount)}
                </Text>
              </View>
            )}
          </Section>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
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
  backSpace: { width: 42 },
  headerCenter: { flex: 1, alignItems: "center", gap: 3 },
  headerTitle: { fontSize: 18, fontWeight: "800", color: COLORS.heading },
  scroll: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 16, gap: 20 },
  hero: { backgroundColor: "#172033", borderRadius: 22, padding: 20, gap: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#FFF1E8",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    flexShrink: 1,
  },
  badgeText: { fontSize: 12, fontWeight: "700", flexShrink: 1 },
  heroLabel: { color: "#CBD5E1", fontSize: 12, marginTop: 4 },
  heroAmount: { color: "#FFFFFF", fontSize: 32, fontWeight: "800" },
  heroDivider: { height: 1, backgroundColor: "#475569", marginVertical: 6 },
  heroId: { color: "#FFFFFF", fontSize: 13, fontWeight: "600" },
  section: { gap: 10 },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: COLORS.heading },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  info: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 5,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  flex: { flex: 1, minWidth: 0, gap: 5 },
  label: { fontSize: 12, color: COLORS.secondary, lineHeight: 18 },
  value: {
    fontSize: 14,
    color: COLORS.heading,
    fontWeight: "700",
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 10,
    marginLeft: 52,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
  },
  itemBorder: { borderTopWidth: 1, borderTopColor: COLORS.border },
  itemNumber: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  itemNumberText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.primaryDark,
  },
  itemAmount: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.heading,
    maxWidth: "40%",
    textAlign: "right",
  },
  voucher: { flexDirection: "row", alignItems: "center", gap: 10 },
  discount: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.green,
    maxWidth: "40%",
    textAlign: "right",
  },
  moneyRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 8,
  },
  dashed: {
    borderTopWidth: 1,
    borderColor: "#CBD5E1",
    borderStyle: "dashed",
    marginVertical: 8,
  },
  totalLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.heading,
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.primaryDark,
    maxWidth: "55%",
    textAlign: "right",
  },
  saving: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F0FDF4",
    padding: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  savingText: { flex: 1, color: "#15803D", fontSize: 12, fontWeight: "700" },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
    backgroundColor: COLORS.background,
  },
  emptyDetails: {
    color: COLORS.secondary,
    textAlign: "center",
    padding: 16,
    fontSize: 13,
  },
});

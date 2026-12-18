import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

const COLORS = {
  primary: "#F97316",
  primaryDark: "#EA580C",
  primaryLight: "#FFF7ED",
  primaryBorder: "#FED7AA",
  text: "#0F172A",
  heading: "#172033",
  secondary: "#64748B",
  muted: "#94A3B8",
  border: "#E2E8F0",
  surface: "#F8FAFC",
  white: "#FFFFFF",
  success: "#16A34A",
  successLight: "#F0FDF4",
  danger: "#DC2626",
  dangerLight: "#FEF2F2",
};

export default function VoucherModal({
  showVoucherModal,
  loadingVouchers,
  voucherError,
  vouchers = [],
  selectedVoucher,
  verifyingVoucher,
  verifyingVoucherId,
  selectionError,
  gross,
  discount,
  payable,
  money,
  voucherReason,
  fetchVouchers,
  handleSelectVoucher,
  handleViewVoucher,
  continuePayment,
  onClose,
}) {
  const safeVouchers = Array.isArray(vouchers) ? vouchers : [];

  return (
    <Modal
      visible={showVoucherModal}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <SafeAreaView edges={["bottom", "left", "right"]} style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <Ionicons
                name="ticket-outline"
                size={24}
                color={COLORS.primary}
              />
            </View>
            <View style={styles.headerCopy}>
              <Text style={styles.title}>Ưu đãi của bạn</Text>
              <Text style={styles.subtitle}>
                Chọn voucher để tiết kiệm chi phí
              </Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Đóng"
              disabled={verifyingVoucher}
              onPress={onClose}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={22} color={COLORS.secondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.listHeading}>
            <Text style={styles.sectionTitle}>Voucher khả dụng</Text>
            <View style={styles.countPill}>
              <Text style={styles.countText}>{safeVouchers.length} mã</Text>
            </View>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {loadingVouchers ? (
              <View style={styles.emptyState}>
                <ActivityIndicator color={COLORS.primary} size="large" />
                <Text style={styles.emptyTitle}>Đang tải ưu đãi</Text>
                <Text style={styles.emptyText}>
                  Vui lòng chờ trong giây lát.
                </Text>
              </View>
            ) : (
              <>
                {!!voucherError && (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={styles.emptyState}
                    onPress={fetchVouchers}
                  >
                    <View style={styles.emptyIcon}>
                      <Ionicons
                        name="refresh-outline"
                        size={25}
                        color={COLORS.primary}
                      />
                    </View>
                    <Text style={styles.errorText}>{voucherError}</Text>
                    <Text style={styles.retryText}>Chạm để tải lại</Text>
                  </TouchableOpacity>
                )}

                {!voucherError && safeVouchers.length === 0 && (
                  <View style={styles.emptyState}>
                    <View style={styles.emptyIcon}>
                      <Ionicons
                        name="ticket-outline"
                        size={27}
                        color={COLORS.muted}
                      />
                    </View>
                    <Text style={styles.emptyTitle}>Chưa có voucher</Text>
                    <Text style={styles.emptyText}>
                      Bạn vẫn có thể tiếp tục thanh toán mà không cần mã giảm
                      giá.
                    </Text>
                  </View>
                )}

                {[...safeVouchers]
                  .sort(
                    (a, b) =>
                      Number(!!voucherReason(a)) - Number(!!voucherReason(b)),
                  )
                  .map((voucher) => {
                    const reason = voucherReason(voucher);
                    const chosen =
                      selectedVoucher?.idCustomerVoucher ===
                      voucher.idCustomerVoucher;
                    const pending =
                      verifyingVoucherId === voucher.idCustomerVoucher;
                    const max = Number(voucher.maxUsage);
                    const hasLimit =
                      voucher.maxUsage != null &&
                      Number.isFinite(max) &&
                      max > 0;
                    const used = Math.max(0, Number(voucher.usedCount) || 0);
                    const percent = hasLimit
                      ? Math.min(100, (used / max) * 100)
                      : 0;
                    const remaining = hasLimit ? Math.max(0, max - used) : null;
                    const saving = Math.max(
                      0,
                      Math.min(
                        Number(gross) || 0,
                        Math.floor(
                          ((Number(gross) || 0) *
                            Number(voucher.discountValue)) /
                            100,
                        ),
                        Number(voucher.maxDiscount ?? gross) || 0,
                      ),
                    );

                    return (
                      <View
                        key={voucher.idCustomerVoucher}
                        style={[
                          styles.ticket,
                          chosen && styles.ticketChosen,
                          !!reason && styles.ticketUnavailable,
                        ]}
                      >
                        <TouchableOpacity
                          activeOpacity={0.82}
                          accessibilityRole="radio"
                          accessibilityState={{
                            checked: chosen,
                            disabled: !!reason || verifyingVoucher,
                          }}
                          disabled={!!reason || verifyingVoucher}
                          onPress={() => handleSelectVoucher(voucher)}
                          style={styles.ticketMain}
                        >
                          <View style={styles.ticketSide}>
                            <Ionicons
                              name="ticket"
                              size={24}
                              color={COLORS.primary}
                            />
                            <Text style={styles.discountValue}>
                              {voucher.discountValue}%
                            </Text>
                            <Text style={styles.brand}>KINGTECH</Text>
                          </View>

                          <View style={styles.ticketContent}>
                            <View style={styles.ticketTopRow}>
                              <Text
                                numberOfLines={1}
                                style={styles.voucherCode}
                              >
                                {voucher.code}
                              </Text>
                              {pending ? (
                                <ActivityIndicator color={COLORS.primary} />
                              ) : (
                                <Ionicons
                                  name={
                                    chosen
                                      ? "checkmark-circle"
                                      : "ellipse-outline"
                                  }
                                  size={23}
                                  color={chosen ? COLORS.primary : COLORS.muted}
                                />
                              )}
                            </View>
                            {!!voucher.name && (
                              <Text
                                numberOfLines={2}
                                style={styles.voucherName}
                              >
                                {voucher.name}
                              </Text>
                            )}
                            <Text style={styles.voucherBenefit}>
                              {voucher.maxDiscount == null
                                ? `Giảm ${voucher.discountValue}%`
                                : `Giảm tối đa ${money(voucher.maxDiscount)}`}
                            </Text>
                            <Text style={styles.metaText}>
                              Đơn tối thiểu {money(voucher.minOrderValue || 0)}
                            </Text>

                            {hasLimit && (
                              <View style={styles.usageBlock}>
                                <View style={styles.usageTrack}>
                                  <View
                                    style={[
                                      styles.usageFill,
                                      { width: `${percent}%` },
                                    ]}
                                  />
                                </View>
                                <View style={styles.usageRow}>
                                  <Text style={styles.usageLabel}>
                                    {remaining === 0
                                      ? "Đã hết lượt"
                                      : percent >= 80
                                        ? "Sắp hết lượt"
                                        : `Đã dùng ${Math.floor(percent)}%`}
                                  </Text>
                                  <Text style={styles.usageRemaining}>
                                    Còn {remaining} lượt
                                  </Text>
                                </View>
                                <Text style={styles.metaText}>
                                  {used}/{max} lượt đã dùng
                                </Text>
                              </View>
                            )}
                          </View>
                        </TouchableOpacity>

                        <View style={styles.ticketFooter}>
                          <Text style={styles.expiryText} numberOfLines={1}>
                            HSD: {voucher.expiresAt || "Không có thông tin"}
                          </Text>
                          <TouchableOpacity
                            disabled={!voucher.idVoucher || verifyingVoucher}
                            onPress={() => handleViewVoucher(voucher)}
                            hitSlop={8}
                            style={styles.conditionButton}
                          >
                            <Text style={styles.conditionText}>Điều kiện</Text>
                            <Ionicons
                              name="chevron-forward"
                              size={14}
                              color={COLORS.primaryDark}
                            />
                          </TouchableOpacity>
                        </View>

                        {(reason || pending || chosen) && (
                          <View
                            style={[
                              styles.notice,
                              !!reason && styles.noticeError,
                            ]}
                          >
                            <Ionicons
                              name={
                                reason
                                  ? "alert-circle-outline"
                                  : pending
                                    ? "time-outline"
                                    : "checkmark-circle-outline"
                              }
                              size={17}
                              color={
                                reason ? COLORS.danger : COLORS.primaryDark
                              }
                            />
                            <Text
                              style={[
                                styles.noticeText,
                                !!reason && styles.noticeErrorText,
                              ]}
                            >
                              {reason ||
                                (pending
                                  ? "Đang kiểm tra voucher..."
                                  : `Đã áp dụng · Tiết kiệm ${money(saving)}`)}
                            </Text>
                          </View>
                        )}
                      </View>
                    );
                  })}
              </>
            )}

            <TouchableOpacity
              accessibilityRole="radio"
              accessibilityState={{
                checked: !selectedVoucher,
                disabled: verifyingVoucher,
              }}
              disabled={verifyingVoucher}
              onPress={() => handleSelectVoucher(null)}
              style={[
                styles.noVoucher,
                !selectedVoucher && styles.noVoucherSelected,
              ]}
            >
              <Ionicons
                name={!selectedVoucher ? "checkmark-circle" : "ellipse-outline"}
                size={22}
                color={!selectedVoucher ? COLORS.primary : COLORS.muted}
              />
              <View style={styles.noVoucherCopy}>
                <Text style={styles.noVoucherTitle}>Không sử dụng voucher</Text>
                <Text style={styles.metaText}>
                  Thanh toán theo giá trị hóa đơn
                </Text>
              </View>
            </TouchableOpacity>
          </ScrollView>

          <View style={styles.footer}>
            {!!selectionError && (
              <View style={styles.selectionErrorBox}>
                <Ionicons
                  name="alert-circle-outline"
                  size={19}
                  color={COLORS.danger}
                />
                <Text style={styles.selectionErrorText}>{selectionError}</Text>
              </View>
            )}

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tổng hóa đơn</Text>
              <Text style={styles.summaryValue}>{money(gross)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Giảm giá dự kiến</Text>
              <Text style={styles.discountText}>−{money(discount)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Cần thanh toán</Text>
              <Text style={styles.totalAmount}>{money(payable)}</Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              disabled={verifyingVoucher || loadingVouchers}
              onPress={continuePayment}
              style={[
                styles.payButton,
                (verifyingVoucher || loadingVouchers) && styles.buttonDisabled,
              ]}
            >
              {verifyingVoucher ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Text style={styles.payButtonText}>Tiếp tục thanh toán</Text>
                  <Ionicons
                    name="arrow-forward"
                    size={19}
                    color={COLORS.white}
                  />
                </>
              )}
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15,23,42,0.52)",
  },
  sheet: {
    height: "90%",
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    overflow: "hidden",
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 4,
    backgroundColor: "#CBD5E1",
    alignSelf: "center",
    marginTop: 9,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 18,
    paddingTop: 15,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCopy: { flex: 1, minWidth: 0, gap: 4 },
  title: { color: COLORS.heading, fontSize: 19, fontWeight: "800" },
  subtitle: { color: COLORS.secondary, fontSize: 12 },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  listHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 15,
    paddingBottom: 10,
  },
  sectionTitle: { color: COLORS.text, fontSize: 14, fontWeight: "800" },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
  },
  countText: { color: COLORS.primaryDark, fontSize: 11, fontWeight: "800" },
  scroll: { flex: 1, backgroundColor: COLORS.surface },
  listContent: { padding: 15, gap: 12, paddingBottom: 18 },
  ticket: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    overflow: "hidden",
  },
  ticketChosen: { borderColor: COLORS.primary, borderWidth: 1.5 },
  ticketUnavailable: { opacity: 0.78 },
  ticketMain: { flexDirection: "row" },
  ticketSide: {
    width: 88,
    paddingVertical: 14,
    paddingHorizontal: 7,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    backgroundColor: COLORS.primaryLight,
    borderRightWidth: 1,
    borderRightColor: COLORS.primaryBorder,
  },
  discountValue: { color: COLORS.primaryDark, fontSize: 24, fontWeight: "900" },
  brand: {
    color: "#C2410C",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  ticketContent: { flex: 1, padding: 12, gap: 5 },
  ticketTopRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  voucherCode: {
    flex: 1,
    color: COLORS.heading,
    fontSize: 15,
    fontWeight: "900",
  },
  voucherName: { color: COLORS.secondary, fontSize: 12, lineHeight: 17 },
  voucherBenefit: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: "800",
  },
  metaText: { color: COLORS.secondary, fontSize: 11, lineHeight: 16 },
  usageBlock: { marginTop: 5, gap: 5 },
  usageTrack: {
    height: 6,
    borderRadius: 6,
    backgroundColor: COLORS.border,
    overflow: "hidden",
  },
  usageFill: {
    height: "100%",
    borderRadius: 6,
    backgroundColor: COLORS.primary,
  },
  usageRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 5,
  },
  usageLabel: { color: COLORS.primaryDark, fontSize: 11, fontWeight: "700" },
  usageRemaining: { color: COLORS.secondary, fontSize: 11 },
  ticketFooter: {
    minHeight: 39,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  expiryText: { flex: 1, color: COLORS.secondary, fontSize: 11 },
  conditionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 1,
    paddingVertical: 3,
  },
  conditionText: { color: COLORS.primaryDark, fontSize: 12, fontWeight: "800" },
  notice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: COLORS.primaryLight,
  },
  noticeText: {
    flex: 1,
    color: COLORS.primaryDark,
    fontSize: 11,
    fontWeight: "700",
    lineHeight: 16,
  },
  noticeError: { backgroundColor: COLORS.dangerLight },
  noticeErrorText: { color: COLORS.danger },
  noVoucher: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  noVoucherSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  noVoucherCopy: { flex: 1, gap: 3 },
  noVoucherTitle: { color: COLORS.text, fontSize: 13, fontWeight: "800" },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 28,
    borderRadius: 16,
    backgroundColor: COLORS.white,
  },
  emptyIcon: {
    width: 54,
    height: 54,
    borderRadius: 17,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 3,
  },
  emptyTitle: { color: COLORS.text, fontSize: 14, fontWeight: "800" },
  emptyText: {
    color: COLORS.secondary,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
  retryText: { color: COLORS.primaryDark, fontSize: 12, fontWeight: "800" },
  footer: {
    paddingHorizontal: 18,
    paddingTop: 13,
    paddingBottom: 12,
    gap: 9,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  selectionErrorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 11,
    backgroundColor: COLORS.dangerLight,
  },
  selectionErrorText: {
    flex: 1,
    color: COLORS.danger,
    fontSize: 11,
    lineHeight: 16,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  summaryLabel: { color: COLORS.secondary, fontSize: 12 },
  summaryValue: { color: COLORS.text, fontSize: 13, fontWeight: "700" },
  discountText: { color: COLORS.success, fontSize: 13, fontWeight: "800" },
  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
    marginTop: 1,
  },
  totalLabel: { color: COLORS.text, fontSize: 14, fontWeight: "800" },
  totalAmount: { color: COLORS.primaryDark, fontSize: 21, fontWeight: "900" },
  payButton: {
    minHeight: 51,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 2,
    elevation: 2,
    shadowColor: COLORS.primaryDark,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
  },
  buttonDisabled: { opacity: 0.55 },
  payButtonText: { color: COLORS.white, fontSize: 15, fontWeight: "800" },
});

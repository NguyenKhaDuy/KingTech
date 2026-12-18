import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  Modal,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const formatVnd = (value) => `${Number(value || 0).toLocaleString("vi-VN")} ₫`;

const getBankId = (bank) =>
  bank?.id ??
  bank?.idBankAccount ??
  bank?.bankAccountId ??
  bank?.id_link_bank_account ??
  null;

export default function WalletMoneyModal({
  mode,
  amount = "",
  onAmountChange,
  banks = [],
  selectedBankId,
  onSelectBank,
  pin = "",
  onPinChange,
  busy = false,
  onSubmit,
  result,
}) {
  const [showPin, setShowPin] = useState(false);
  const pinInputRef = useRef(null);
  const [pinFocused, setPinFocused] = useState(false);
  const withdrawing = mode === "withdraw";
  const bankList = Array.isArray(banks) ? banks : [];

  const hasAmount = String(amount ?? "").length > 0;
  const hasResult = result !== null && result !== undefined;

  const status = String(result?.status ?? "PENDING")
    .trim()
    .toUpperCase();
  const completed = ["SUCCESS", "COMPLETED", "SUCCESSFUL"].includes(status);
  const failed = ["FAILED", "REJECTED", "CANCELLED", "CANCELED"].includes(
    status,
  );
  const pending = ["PENDING", "PROCESSING"].includes(status);
  const statusLabel =
    {
      SUCCESS: "Thành công",
      COMPLETED: "Thành công",
      SUCCESSFUL: "Thành công",
      PENDING: "Chờ xử lý",
      PROCESSING: "Đang xử lý",
      FAILED: "Thất bại",
      REJECTED: "Từ chối",
      CANCELLED: "Đã hủy",
      CANCELED: "Đã hủy",
    }[status] ?? status;
  const statusColor = completed
    ? "#166534"
    : failed
      ? "#B91C1C"
      : pending
        ? "#B45309"
        : "#475569";
  const statusBg = completed
    ? "#DCFCE7"
    : failed
      ? "#FEE2E2"
      : pending
        ? "#FEF3C7"
        : "#F1F5F9";
  const selectedBank = bankList.find(
    (bank) => String(getBankId(bank)) === String(selectedBankId),
  );

  const numericAmount = Number(amount || 0);

  const validAmount =
    Number.isFinite(numericAmount) &&
    numericAmount >= 10000 &&
    Number.isInteger(numericAmount);

  const hasSelectedBank =
    selectedBankId !== null &&
    selectedBankId !== undefined &&
    String(selectedBankId).trim() !== "";

  const validPin = !withdrawing || /^\d{6}$/.test(String(pin ?? ""));

  const canSubmit =
    !busy &&
    !hasResult &&
    validAmount &&
    hasSelectedBank &&
    typeof onSubmit === "function";

  useEffect(() => {
    if (hasResult || !withdrawing) {
      setShowPin(false);
      onPinChange?.("");
    }
  }, [hasResult, withdrawing]);

  const closePin = () => {
    if (busy) return;
    Keyboard.dismiss();
    setShowPin(false);
    onPinChange?.("");
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    if (withdrawing) {
      Keyboard.dismiss();
      onPinChange?.("");
      setShowPin(true);
    } else {
      onSubmit();
    }
  };

  return (
    <>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.label}>Số tiền (VNĐ)</Text>

        <TextInput
          style={styles.input}
          keyboardType="number-pad"
          placeholder="Tối thiểu 10.000"
          placeholderTextColor="#94A3B8"
          value={String(amount ?? "")}
          onChangeText={(value) => onAmountChange?.(value.replace(/\D/g, ""))}
          editable={!busy && !hasResult}
        />

        {hasAmount ? (
          <Text style={styles.hint}>{formatVnd(amount)}</Text>
        ) : null}
        <View style={styles.bankSection}>
          <View style={styles.sectionHeader}>
            <Ionicons name="business-outline" size={19} color="#FF6B00" />

            <Text style={styles.sectionTitle}>
              {withdrawing
                ? "Tài khoản ngân hàng nhận tiền"
                : "Tài khoản ngân hàng nạp tiền"}
            </Text>
          </View>

          {bankList.length === 0 ? (
            <View style={styles.emptyBank}>
              <Ionicons name="alert-circle-outline" size={22} color="#B45309" />

              <Text style={styles.warning}>
                Bạn chưa liên kết ngân hàng. Hãy liên kết tài khoản ngân hàng
                trước khi {withdrawing ? "rút tiền." : "nạp tiền."}
              </Text>
            </View>
          ) : (
            bankList.map((bank, index) => {
              const id = getBankId(bank);

              const active =
                id !== null && String(id) === String(selectedBankId ?? "");

              const bankName = String(
                bank?.bankCode ?? bank?.bankBin ?? "Ngân hàng",
              );

              const accountInfo = [bank?.accountNumber, bank?.accountName]
                .filter(
                  (value) =>
                    value !== null &&
                    value !== undefined &&
                    String(value).trim() !== "",
                )
                .map(String)
                .join(" · ");

              return (
                <TouchableOpacity
                  key={String(id ?? index)}
                  style={[styles.bank, active ? styles.bankActive : null]}
                  activeOpacity={0.75}
                  onPress={() => {
                    if (id !== null && !busy && !hasResult) {
                      onSelectBank?.(String(id));
                    }
                  }}
                  disabled={busy || hasResult || id === null}
                >
                  <View
                    style={[styles.bankIcon, active && styles.bankIconActive]}
                  >
                    <Ionicons
                      name="card-outline"
                      size={21}
                      color={active ? "#FF6B00" : "#64748B"}
                    />
                  </View>

                  <View style={styles.bankText}>
                    <Text style={styles.bankTitle}>{bankName}</Text>

                    {accountInfo ? (
                      <Text style={styles.bankSub}>{accountInfo}</Text>
                    ) : null}

                    {id === null ? (
                      <Text style={styles.warning}>
                        API chưa trả về ID liên kết
                      </Text>
                    ) : null}
                  </View>

                  <Ionicons
                    name={active ? "radio-button-on" : "radio-button-off"}
                    color={active ? "#FF6B00" : "#94A3B8"}
                    size={23}
                  />
                </TouchableOpacity>
              );
            })
          )}
        </View>

        <View style={styles.infoBox}>
          <Ionicons
            name="information-circle-outline"
            size={19}
            color="#64748B"
          />

          <Text style={styles.info}>
            {withdrawing
              ? "Yêu cầu rút tiền sẽ được gửi đến hệ thống để xử lý."
              : "Yêu cầu nạp tiền sẽ được ghi nhận với tài khoản ngân hàng đã chọn."}
            Trạng thái giao dịch phụ thuộc vào kết quả xử lý của hệ thống.
          </Text>
        </View>

        {hasResult ? (
          <View style={styles.result}>
            <View style={styles.resultHero}>
              <View
                style={[
                  styles.resultIconOuter,
                  { backgroundColor: failed ? "#FEF2F2" : "#F0FDF4" },
                ]}
              >
                <View
                  style={[
                    styles.resultIconInner,
                    { backgroundColor: failed ? "#DC2626" : "#16A34A" },
                  ]}
                >
                  <Ionicons
                    name={failed ? "close" : "checkmark"}
                    size={32}
                    color="#FFFFFF"
                  />
                </View>
              </View>
              <Text style={styles.resultTitle}>
                {failed
                  ? "Giao dịch không thành công"
                  : completed
                    ? "Giao dịch thành công!"
                    : "Gửi yêu cầu thành công!"}
              </Text>
              <Text style={styles.resultSubtitle}>
                {failed
                  ? "Vui lòng kiểm tra thông tin giao dịch."
                  : completed
                    ? "Giao dịch của bạn đã hoàn tất."
                    : `Yêu cầu ${withdrawing ? "rút" : "nạp"} tiền của bạn đã được ghi nhận.`}
              </Text>
              <Text style={styles.resultAmountLabel}>
                Số tiền {withdrawing ? "rút" : "nạp"}
              </Text>
              <Text style={styles.resultAmount}>
                {formatVnd(result?.amount ?? amount)}
              </Text>
            </View>
            <View style={styles.resultDivider} />
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Loại giao dịch</Text>
              <Text style={styles.resultValue}>
                {withdrawing ? "Rút tiền" : "Nạp tiền"}
              </Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Trạng thái</Text>
              <View style={[styles.resultBadge, { backgroundColor: statusBg }]}>
                <Ionicons
                  name={
                    completed
                      ? "checkmark-circle-outline"
                      : failed
                        ? "alert-circle-outline"
                        : "time-outline"
                  }
                  size={15}
                  color={statusColor}
                />
                <Text style={[styles.resultBadgeText, { color: statusColor }]}>
                  {statusLabel}
                </Text>
              </View>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Ngân hàng</Text>
              <Text style={styles.resultValue}>
                {String(selectedBank?.bankCode ?? selectedBank?.bankBin ?? "—")}
              </Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Mã giao dịch</Text>
              <Text selectable style={styles.resultValue}>
                {String(result?.transactionId ?? "—")}
              </Text>
            </View>
            <View style={styles.resultDivider} />
            <View
              style={[
                styles.resultNotice,
                { backgroundColor: failed ? "#FEF2F2" : "#FFF7ED" },
              ]}
            >
              <Ionicons
                name="information-circle-outline"
                size={20}
                color={failed ? "#B91C1C" : "#EA580C"}
              />
              <Text
                style={[
                  styles.resultNoticeText,
                  failed && { color: "#B91C1C" },
                ]}
              >
                {String(
                  result?.message ||
                    (pending
                      ? "Yêu cầu của bạn đang chờ hệ thống xử lý. Vui lòng theo dõi trạng thái giao dịch."
                      : completed
                        ? "Giao dịch đã được xử lý thành công."
                        : failed
                          ? "Vui lòng kiểm tra trạng thái hoặc liên hệ hỗ trợ."
                          : "Vui lòng theo dõi trạng thái giao dịch."),
                )}
              </Text>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.submit, !canSubmit && styles.disabled]}
            onPress={handleSubmit}
            disabled={!canSubmit}
            activeOpacity={0.8}
          >
            {busy ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <View style={styles.submitContent}>
                <Ionicons
                  name={
                    withdrawing
                      ? "arrow-up-circle-outline"
                      : "arrow-down-circle-outline"
                  }
                  size={20}
                  color="#FFFFFF"
                />

                <Text style={styles.submitText}>
                  {withdrawing ? "Rút tiền" : "Tạo yêu cầu nạp tiền"}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </ScrollView>
      <Modal
        visible={showPin && withdrawing && !hasResult}
        transparent
        animationType="fade"
        onRequestClose={closePin}
        statusBarTranslucent
        onShow={() => pinInputRef.current?.focus()}
      >
        <KeyboardAvoidingView
          style={styles.pinOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={styles.pinDialog} accessibilityViewIsModal>
            <TouchableOpacity
              style={styles.pinClose}
              onPress={closePin}
              disabled={busy}
              accessibilityLabel="Đóng xác thực PIN"
            >
              <Ionicons name="close" size={24} color="#64748B" />
            </TouchableOpacity>
            <View style={styles.pinIcon}>
              <Ionicons name="lock-closed-outline" size={28} color="#FF6B00" />
            </View>
            <Text style={styles.pinTitle}>Nhập mã PIN</Text>
            <Text style={styles.pinSubtitle}>Xác thực giao dịch rút tiền</Text>
            <Text style={styles.pinAmount}>{formatVnd(amount)}</Text>
            <View style={styles.pinFields}>
              <View style={styles.pinBoxes} pointerEvents="none">
                {Array.from({ length: 6 }, (_, i) => (
                  <View
                    key={i}
                    style={[
                      styles.pinBox,
                      pinFocused &&
                        i === Math.min(String(pin ?? "").length, 5) &&
                        styles.pinBoxActive,
                    ]}
                  >
                    {i < String(pin ?? "").length && (
                      <View style={styles.pinBullet} />
                    )}
                  </View>
                ))}
              </View>
              <TextInput
                ref={pinInputRef}
                style={styles.pinInput}
                value={String(pin ?? "")}
                onChangeText={(value) =>
                  onPinChange?.(value.replace(/\D/g, "").slice(0, 6))
                }
                keyboardType="number-pad"
                secureTextEntry
                maxLength={6}
                caretHidden
                contextMenuHidden
                autoCorrect={false}
                editable={!busy && !hasResult}
                onFocus={() => setPinFocused(true)}
                onBlur={() => setPinFocused(false)}
                accessibilityLabel="Nhập mã PIN gồm 6 chữ số"
              />
            </View>
            <Text style={styles.pinHint}>
              Vui lòng nhập mã PIN gồm 6 chữ số
            </Text>
            <TouchableOpacity
              style={[
                styles.submit,
                styles.pinConfirm,
                (!canSubmit || !validPin) && styles.disabled,
              ]}
              disabled={!canSubmit || !validPin}
              onPress={() => {
                if (canSubmit && validPin) {
                  Keyboard.dismiss();
                  onSubmit();
                }
              }}
            >
              {busy ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>Xác nhận</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  pinOverlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  pinDialog: {
    width: "100%",
    maxWidth: 350,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 20,
    alignItems: "center",
    elevation: 8,
  },
  pinClose: { position: "absolute", right: 14, top: 14, padding: 6, zIndex: 1 },
  pinIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#FFF0E5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  pinTitle: { fontSize: 21, fontWeight: "700", color: "#172554" },
  pinSubtitle: { fontSize: 13, color: "#64748B", marginTop: 6 },
  pinAmount: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FF6B00",
    marginTop: 10,
  },
  pinFields: { width: "100%", position: "relative", marginTop: 22 },
  pinBoxes: { flexDirection: "row", gap: 8 },
  pinBox: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  pinBoxActive: { borderColor: "#FF6B00", borderWidth: 1.5 },
  pinBullet: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#172554",
  },
  pinInput: {
    ...StyleSheet.absoluteFillObject,
    color: "transparent",
    backgroundColor: "transparent",
    padding: 0,
    opacity: 0.02,
  },
  pinHint: {
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 10,
    textAlign: "center",
  },
  pinConfirm: { width: "100%", marginTop: 14 },
  content: {
    paddingBottom: 18,
  },

  label: {
    color: "#172554",
    fontWeight: "700",
    marginTop: 12,
    marginBottom: 8,
    fontSize: 14,
  },

  input: {
    borderWidth: 1,
    borderColor: "#D6DEE8",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: "#0F172A",
    fontSize: 16,
    backgroundColor: "#FFFFFF",
  },

  hint: {
    color: "#64748B",
    marginTop: 5,
  },

  bankSection: {
    marginTop: 18,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },

  sectionTitle: {
    color: "#172554",
    fontSize: 14,
    fontWeight: "700",
    flex: 1,
  },

  bank: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 8,
    backgroundColor: "#FFFFFF",
  },

  bankActive: {
    borderColor: "#FF6B00",
    backgroundColor: "#FFF7ED",
  },

  bankIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  bankIconActive: {
    backgroundColor: "#FFEDD5",
  },

  bankText: {
    flex: 1,
  },

  bankTitle: {
    fontWeight: "700",
    color: "#172554",
    fontSize: 14,
  },

  bankSub: {
    color: "#64748B",
    marginTop: 4,
    fontSize: 12,
  },

  emptyBank: {
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-start",
    padding: 12,
    backgroundColor: "#FFFBEB",
    borderRadius: 12,
  },

  warning: {
    color: "#B45309",
    fontSize: 12,
    flexShrink: 1,
  },

  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#F1F5F9",
    padding: 12,
    borderRadius: 12,
    marginTop: 16,
  },

  info: {
    flex: 1,
    color: "#64748B",
    fontSize: 12,
    lineHeight: 19,
  },

  submit: {
    backgroundColor: "#FF6B00",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },

  disabled: {
    opacity: 0.5,
  },

  submitContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  submitText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },

  result: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 2,
    shadowColor: "#0F172A",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  resultHero: { alignItems: "center", gap: 8 },
  resultIconOuter: {
    width: 86,
    height: 86,
    borderRadius: 43,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  resultIconInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#172554",
    textAlign: "center",
  },
  resultSubtitle: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 20,
  },
  resultAmountLabel: { fontSize: 13, color: "#64748B", marginTop: 10 },
  resultAmount: {
    fontSize: 30,
    fontWeight: "800",
    color: "#FF6B00",
    textAlign: "center",
  },
  resultDivider: { height: 1, backgroundColor: "#E2E8F0", marginVertical: 18 },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 14,
  },
  resultLabel: { color: "#64748B", fontSize: 13, flexShrink: 0 },
  resultValue: {
    color: "#172554",
    fontSize: 13,
    fontWeight: "600",
    flexShrink: 1,
    textAlign: "right",
  },
  resultBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    flexShrink: 1,
  },
  resultBadgeText: { fontSize: 12, fontWeight: "600", flexShrink: 1 },
  resultNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    borderRadius: 12,
  },
  resultNoticeText: { flex: 1, color: "#9A3412", fontSize: 12, lineHeight: 19 },
});

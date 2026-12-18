import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const COLORS = {
  primary: "#FF6600",
  primaryLight: "#FFF1E8",
  navy: "#172033",
  text: "#202B3C",
  secondary: "#64748B",
  border: "#E9EEF5",
  green: "#16A36A",
  red: "#E5484D",
};

const money = (value) => `${Number(value ?? 0).toLocaleString("vi-VN")} ₫`;

export default function TechnicianWalletCard({
  wallet,
  loading,
  error,
  onOpen,
  onHistory,
  onRetry,
}) {
  const hasWallet = Boolean(wallet?.walletId);
  const disabled = loading || !hasWallet;

  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <View style={styles.headingLeft}>
          <View style={styles.headingIcon}>
            <Ionicons name="wallet-outline" size={20} color={COLORS.primary} />
          </View>

          <View>
            <Text style={styles.headingTitle}>Ví điện tử</Text>
            <Text style={styles.headingSubtitle}>
              Quản lý tài chính của bạn
            </Text>
          </View>
        </View>

        <View style={styles.secureBadge}>
          <Ionicons name="shield-checkmark" size={14} color={COLORS.green} />
          <Text style={styles.secureText}>Bảo mật</Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.circleOne} />
        <View style={styles.circleTwo} />

        <View style={styles.brand}>
          <View style={styles.logo}>
            <Ionicons name="wallet" size={23} color={COLORS.primary} />
          </View>

          <View>
            <Text style={styles.brandTitle}>KingTech Pay</Text>
            <Text style={styles.brandSubtitle}>
              Ví thanh toán kỹ thuật viên
            </Text>
          </View>

          <View style={styles.cardIcon}>
            <Ionicons name="card-outline" size={23} color="#FFFFFF" />
          </View>
        </View>

        <View style={styles.balanceContainer}>
          <View style={styles.balanceLabelRow}>
            <Text style={styles.balanceLabel}>Số dư khả dụng</Text>

            <Ionicons name="eye-outline" size={17} color="#AEBBD0" />
          </View>

          {loading ? (
            <View style={styles.loadingBalance}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={styles.loadingText}>Đang tải số dư...</Text>
            </View>
          ) : (
            <Text style={styles.balance} numberOfLines={1} adjustsFontSizeToFit>
              {hasWallet ? money(wallet.balance) : "-- ₫"}
            </Text>
          )}
        </View>

        <View style={styles.divider} />

        <View style={styles.cardFooter}>
          <View style={styles.statusContainer}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: hasWallet
                    ? wallet.hasPin
                      ? "#4ADE80"
                      : "#FBBF24"
                    : "#F87171",
                },
              ]}
            />

            <Text style={styles.statusText} numberOfLines={1}>
              {hasWallet
                ? wallet.hasPin
                  ? "Đã thiết lập mã PIN"
                  : "Chưa thiết lập mã PIN"
                : error || "Chưa có thông tin ví"}
            </Text>
          </View>

          <Text style={styles.currency}>VND</Text>
        </View>
      </View>

      {!loading && error ? (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={17} color={COLORS.red} />

          <Text style={styles.errorText}>{error}</Text>

          <TouchableOpacity onPress={onRetry} style={styles.retryButton}>
            <Ionicons name="refresh" size={15} color={COLORS.primary} />
            <Text style={styles.retryText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.actions}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.openButton, disabled && styles.disabledButton]}
          onPress={onOpen}
          disabled={disabled}
        >
          <Ionicons name="wallet-outline" size={19} color="#FFFFFF" />
          <Text style={styles.openText}>Mở ví</Text>
          <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.historyButton, disabled && styles.disabledHistory]}
          onPress={onHistory}
          disabled={disabled}
        >
          <Ionicons name="receipt-outline" size={19} color={COLORS.primary} />
          <Text style={styles.historyText}>Lịch sử</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.securityNote}>
        <Ionicons name="lock-closed-outline" size={13} color="#94A3B8" />
        <Text style={styles.securityText}>
          Giao dịch được bảo vệ bằng mã PIN cá nhân
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginHorizontal: 16,
    marginTop: 20,
  },

  heading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  headingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  headingIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  headingTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.navy,
  },

  headingSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 3,
  },

  secureBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#EAF8F0",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
  },

  secureText: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: "800",
  },

  card: {
    backgroundColor: COLORS.navy,
    borderRadius: 21,
    padding: 19,
    minHeight: 195,
    overflow: "hidden",

    elevation: 5,
    shadowColor: COLORS.navy,
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 5,
    },
  },

  circleOne: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(255,255,255,0.035)",
    top: -90,
    right: -45,
  },

  circleTwo: {
    position: "absolute",
    width: 125,
    height: 125,
    borderRadius: 63,
    backgroundColor: "rgba(255,102,0,0.09)",
    bottom: -75,
    right: 30,
  },

  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  logo: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  brandTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900",
  },

  brandSubtitle: {
    color: "#B6C0D1",
    fontSize: 10,
    marginTop: 3,
  },

  cardIcon: {
    marginLeft: "auto",
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.09)",
    alignItems: "center",
    justifyContent: "center",
  },

  balanceContainer: {
    marginTop: 22,
  },

  balanceLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  balanceLabel: {
    color: "#B6C2D3",
    fontSize: 11,
  },

  balance: {
    color: "#FFFFFF",
    fontSize: 29,
    fontWeight: "900",
    marginTop: 7,
  },

  loadingBalance: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 43,
    marginTop: 5,
  },

  loadingText: {
    color: "#B6C2D3",
    fontSize: 12,
  },

  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.13)",
    marginTop: 15,
    marginBottom: 12,
  },

  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    flex: 1,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  statusText: {
    color: "#D2DAE6",
    fontSize: 10,
    fontWeight: "600",
  },

  currency: {
    color: "#AEBBD0",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
  },

  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    padding: 11,
    backgroundColor: "#FEF2F2",
    borderRadius: 11,
    gap: 7,
  },

  errorText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.red,
  },

  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  retryText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "800",
  },

  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },

  openButton: {
    flex: 1.2,
    height: 48,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  openText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },

  historyButton: {
    flex: 1,
    height: 48,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  historyText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },

  disabledButton: {
    opacity: 0.5,
  },

  disabledHistory: {
    opacity: 0.5,
  },

  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 12,
  },

  securityText: {
    fontSize: 10,
    color: "#94A3B8",
  },
});

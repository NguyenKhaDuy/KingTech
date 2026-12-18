import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { s } from "./walletStyles";
import { C, money } from "./walletUtils";

export default function WalletBalanceCard({ wallet, loading }) {
  return (
    <View style={s.balanceCard}>
      <View style={s.cardGlowOne} />
      <View style={s.cardGlowTwo} />
      <View style={s.balanceTop}>
        <View style={s.brandIcon}>
          <Ionicons name="wallet" size={23} color={C.orange} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.brand}>KingTech Pay</Text>
          <Text style={s.brandSub}>Tài chính trong tầm tay</Text>
        </View>
        <View style={s.vndPill}>
          <Text style={s.vnd}>VND</Text>
        </View>
      </View>
      <Text style={s.balanceLabel}>SỐ DƯ KHẢ DỤNG</Text>
      {loading ? (
        <ActivityIndicator
          color="#FFFFFF"
          style={{ alignSelf: "flex-start", marginTop: 13 }}
        />
      ) : (
        <Text style={s.balance} adjustsFontSizeToFit numberOfLines={1}>
          {wallet ? money(wallet.balance) : "-- ₫"}
        </Text>
      )}
      <View style={s.balanceBottom}>
        <View style={s.pinStatus}>
          <Ionicons
            name={wallet?.hasPin ? "checkmark-circle" : "alert-circle"}
            size={16}
            color={wallet?.hasPin ? "#86EFAC" : "#FDE68A"}
          />
          <Text style={s.pinStatusText}>
            {wallet?.hasPin
              ? "Ví đã được bảo vệ bằng PIN"
              : "Bạn chưa thiết lập mã PIN"}
          </Text>
        </View>
        <Ionicons
          name="card-outline"
          size={24}
          color="rgba(255,255,255,0.45)"
        />
      </View>
      <View style={s.cardAccent} />
    </View>
  );
}

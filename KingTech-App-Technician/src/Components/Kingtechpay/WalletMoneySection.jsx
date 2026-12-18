import React from "react";
import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { s } from "./walletStyles";

export default function WalletMoneySection({ wallet, onDeposit, onWithdraw }) {
  const disabled = wallet == null;
  return (
    <View style={s.moneySection}>
      <Text style={s.quickTitle}>Thao tác nhanh</Text>
      <View style={s.moneyActions}>
        <Pressable
          style={[s.moneyAction, s.moneyDeposit, disabled && s.disabled]}
          disabled={disabled}
          onPress={onDeposit}
        >
          <View style={s.moneyIconDeposit}>
            <Ionicons name="add" size={23} color="#FFFFFF" />
          </View>
          <View style={s.moneyActionText}>
            <Text style={s.moneyActionTitle}>Nạp tiền</Text>
            <Text style={s.moneyActionSub}>Thêm tiền vào ví</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
        </Pressable>
        <Pressable
          style={[s.moneyAction, s.moneyWithdraw, disabled && s.disabled]}
          disabled={disabled}
          onPress={onWithdraw}
        >
          <View style={s.moneyIconWithdraw}>
            <Ionicons name="arrow-up" size={22} color="#E65C00" />
          </View>
          <View style={s.moneyActionText}>
            <Text style={[s.moneyActionTitle, { color: "#172033" }]}>
              Rút tiền
            </Text>
            <Text style={s.moneyActionSub}>Về ngân hàng liên kết</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#9AA5B4" />
        </Pressable>
      </View>
    </View>
  );
}

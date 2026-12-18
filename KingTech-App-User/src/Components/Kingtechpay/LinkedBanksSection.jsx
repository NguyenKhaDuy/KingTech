import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { s } from "./walletStyles";
import { C, getBankId } from "./walletUtils";
import WalletAction from "./WalletAction";

export default function LinkedBanksSection({
  wallet,
  banks = [],
  onAdd,
  onRemove,
}) {
  const bankList = Array.isArray(banks) ? banks : [];
  return (
    <>
      <View style={s.sectionHeadingRow}>
        <View>
          <Text style={s.sectionTitle}>Ngân hàng liên kết</Text>
          <Text style={s.sectionCaption}>Tài khoản dùng cho giao dịch ví</Text>
        </View>
        <View style={s.countBadge}>
          <Text style={s.countBadgeText}>{bankList.length}</Text>
        </View>
      </View>
      <View style={s.panel}>
        <WalletAction
          icon="add-circle-outline"
          title="Thêm tài khoản ngân hàng"
          subtitle="Liên kết tài khoản mới với KingTech Pay"
          onPress={onAdd}
          disabled={!wallet}
        />
        {bankList.map((bank, index) => (
          <View key={String(getBankId(bank) ?? index)} style={s.bankCard}>
            <View style={s.bankCardTop}>
              <View style={s.bankIcon}>
                <Ionicons name="business" size={20} color={C.orange} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.bankTitle}>
                  {String(bank?.bankCode || bank?.bankBin || "Ngân hàng")}
                </Text>
                <Text style={s.bankVerified}>
                  <Ionicons name="checkmark-circle" size={12} color={C.green} />{" "}
                  Đã liên kết
                </Text>
              </View>
              <TouchableOpacity
                style={s.trash}
                onPress={() => onRemove?.(bank)}
                activeOpacity={0.7}
                accessibilityLabel="Hủy liên kết ngân hàng"
              >
                <Ionicons name="trash-outline" size={18} color={C.red} />
              </TouchableOpacity>
            </View>
            <View style={s.bankDivider} />
            <Text style={s.bankNumber}>
              {String(bank?.accountNumber || "—")}
            </Text>
            <Text style={s.bankName}>
              {String(bank?.accountName || "Chưa có tên chủ tài khoản")}
            </Text>
          </View>
        ))}
        {bankList.length === 0 ? (
          <View style={s.emptyBankWrap}>
            <View style={s.emptyBankIcon}>
              <Ionicons name="business-outline" size={24} color="#A0AABA" />
            </View>
            <Text style={s.emptyBankTitle}>Chưa có tài khoản liên kết</Text>
            <Text style={s.emptyBank}>
              Thêm ngân hàng để thuận tiện nạp và rút tiền.
            </Text>
          </View>
        ) : null}
      </View>
    </>
  );
}

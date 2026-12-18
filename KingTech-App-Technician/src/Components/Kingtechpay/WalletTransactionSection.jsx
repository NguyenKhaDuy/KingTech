import React from "react";
import { View, Text } from "react-native";
import { s } from "./walletStyles";
import WalletAction from "./WalletAction";

export default function WalletTransactionSection({ wallet, onHistory }) {
  return (
    <>
      <View style={s.sectionHeadingRow}>
        <View>
          <Text style={s.sectionTitle}>Lịch sử giao dịch</Text>
          <Text style={s.sectionCaption}>
            Theo dõi các khoản nạp và rút tiền
          </Text>
        </View>
      </View>
      <View style={s.panel}>
        <WalletAction
          icon="receipt-outline"
          title="Xem tất cả giao dịch"
          subtitle="Chi tiết và trạng thái từng giao dịch"
          onPress={onHistory}
          disabled={!wallet}
        />
      </View>
    </>
  );
}

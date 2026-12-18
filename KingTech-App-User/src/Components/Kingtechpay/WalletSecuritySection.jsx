import React from "react";
import { View, Text } from "react-native";
import { s } from "./walletStyles";
import WalletAction from "./WalletAction";

export default function WalletSecuritySection({ wallet, onShowPin }) {
  return (
    <>
      <View style={s.sectionHeadingRow}>
        <View>
          <Text style={s.sectionTitle}>Bảo mật ví</Text>
          <Text style={s.sectionCaption}>Giữ an toàn cho số dư của bạn</Text>
        </View>
      </View>
      <View style={s.panel}>
        {!wallet?.hasPin ? (
          <WalletAction
            icon="keypad-outline"
            title="Thiết lập mã PIN"
            subtitle="Tạo mã PIN 6 số để bảo vệ ví"
            onPress={() => onShowPin("createPin")}
            disabled={!wallet}
          />
        ) : (
          <WalletAction
            icon="lock-closed-outline"
            title="Thay đổi mã PIN"
            subtitle="Cập nhật mã PIN bảo mật ví của bạn"
            onPress={() => onShowPin("changePin")}
          />
        )}
      </View>
    </>
  );
}
